// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import { execFile } from "node:child_process"
import { promisify } from "node:util"
import { mkdtemp, readdir, readFile, writeFile, access } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { Runner, parseJobOutput } from "@mwater/integration-runner"

const execFileP = promisify(execFile)
/** Image under test; the release script points this at the versioned build. */
const IMAGE = process.env.RUNTIME_IMAGE_PYTHON ?? "localhost/integrator-runtime-python:dev"

async function ok(cmd: string, args: string[]): Promise<boolean> {
  try {
    await execFileP(cmd, args)
    return true
  } catch {
    return false
  }
}

const PODMAN = await ok("podman", ["--version"])
const RUNSC = await access("/usr/local/bin/runsc").then(() => true, () => false)
const HAS_IMAGE = PODMAN && (await ok("podman", ["image", "exists", IMAGE]))
const AVAILABLE = PODMAN && RUNSC && HAS_IMAGE
if (PODMAN && RUNSC && !HAS_IMAGE) {
  console.error(`Skipping: build the image first (pnpm build:image in runtimes/python)`)
}

// Harness tests are network-free: every job runs with network:false
const runner = new Runner({ network: "integrator-jobs-pytest", egress: "open" })

before(async () => {
  if (!AVAILABLE) return
  await runner.ensureReady()
}, { timeout: 60_000 })

after(async () => {
  if (!AVAILABLE) return
  await runner.teardown()
})

const RUN_CODE = `
import numpy as np
import rasterio
from rasterio.transform import from_origin

def run(ctx):
    print("log line from integration")  # must land on stderr, not stdout
    data = (np.ones((64, 64)) * ctx.params["value"]).astype("float32")
    with rasterio.open(
        f"{ctx.out_dir}/layer.tif", "w", driver="GTiff",
        width=64, height=64, count=1, dtype="float32",
        crs="EPSG:4326", transform=from_origin(-10, 10, 0.1, 0.1),
    ) as dst:
        dst.write(data, 1)
    return {
        "rasters": [{"path": "layer.tif"}],
        "data": {"stats": [{"mean": float(data.mean())}]},
        "state": {"cursor": (ctx.previous_state or {}).get("cursor", 0) + 1, "catalog": ctx.catalog},
    }
`

/** What the server tells the job it has already published, per raster destination. */
const CATALOG = { rain: { snapshots: [{ timestamp: "2026-01-01T00:00:00Z", sources: 1 }] } }

test("run mode: entrypoint, mounts, result JSON, print-redirect", { skip: !AVAILABLE }, async () => {
  const outDir = await mkdtemp(path.join(tmpdir(), "pyjob-out-"))
  const result = await runner.run({
    image: IMAGE,
    network: false,
    payload: {
      definition: { code: RUN_CODE },
      previousState: { cursor: 41 },
      params: { value: 2.5 },
      catalog: CATALOG
    },
    mounts: { outDir }
  })
  assert.equal(result.status, "succeeded", result.stderrTail)
  const output = parseJobOutput<{
    rasters: { path: string }[]
    data: { stats: { mean: number }[] }
    state: { cursor: number }
  }>(result)
  assert.equal(output.rasters[0].path, "layer.tif")
  assert.equal(output.data.stats[0].mean, 2.5)
  assert.equal(output.state.cursor, 42)
  assert.ok((await readdir(outDir)).includes("layer.tif"))
  assert.match(result.stderrTail, /log line from integration/)
  assert.doesNotMatch(result.stdout, /log line/)
}, { timeout: 120_000 })

test("run mode: subprocess stdout cannot corrupt the result channel", { skip: !AVAILABLE }, async () => {
  const result = await runner.run({
    image: IMAGE,
    network: false,
    payload: {
      definition: {
        code: `import subprocess
def run(ctx):
    subprocess.run(["sh", "-c", "echo CONTAMINANT"], check=True)  # inherits fd 1
    return {"state": {"ok": True}}
`
      }
    }
  })
  assert.equal(result.status, "succeeded", result.stderrTail)
  const output = parseJobOutput<{ state: { ok: boolean } }>(result)
  assert.equal(output.state.ok, true)
  assert.doesNotMatch(result.stdout, /CONTAMINANT/)
  assert.match(result.stderrTail, /CONTAMINANT/)
}, { timeout: 120_000 })

test("snippet mode: prints go to stdout", { skip: !AVAILABLE }, async () => {
  const result = await runner.run({
    image: IMAGE,
    network: false,
    payload: {
      mode: "snippet",
      code: `import rasterio, xarray, geopandas\nprint("libs ok", ctx.params["msg"])`,
      params: { msg: "hello" }
    }
  })
  assert.equal(result.status, "succeeded", result.stderrTail)
  assert.match(result.stdout, /libs ok hello/)
}, { timeout: 120_000 })

test("exception produces failed status with traceback", { skip: !AVAILABLE }, async () => {
  const result = await runner.run({
    image: IMAGE,
    network: false,
    payload: { definition: { code: `def run(ctx):\n    raise ValueError("nope")` } }
  })
  assert.equal(result.status, "failed")
  assert.match(result.stderrTail, /ValueError: nope/)
}, { timeout: 120_000 })

test("gdal CLI is present for subprocess use", { skip: !AVAILABLE }, async () => {
  const result = await runner.run({
    image: IMAGE,
    network: false,
    payload: {
      mode: "snippet",
      code: `import subprocess\nprint(subprocess.run(["gdalinfo", "--version"], capture_output=True, text=True).stdout)`
    }
  })
  assert.equal(result.status, "succeeded", result.stderrTail)
  assert.match(result.stdout, /GDAL \d/)
}, { timeout: 120_000 })

test("multi-file job: packages and relative imports", { skip: !AVAILABLE }, async () => {
  const result = await runner.run({
    image: IMAGE,
    network: false,
    payload: {
      files: {
        "flood/__init__.py": "",
        "flood/grids.py": "def double(n):\n    return n * 2\n",
        "flood/daily.py": "from .grids import double\n\ndef run(ctx):\n    return {'state': {'value': double(ctx.params['n'])}}\n"
      },
      entry: "flood/daily.py",
      params: { n: 21 }
    }
  })
  assert.equal(result.status, "succeeded", result.stderrTail)
  assert.deepEqual(parseJobOutput<{ state: unknown }>(result).state, { value: 42 })
}, { timeout: 120_000 })

test("multi-file job: snippets can import the files", { skip: !AVAILABLE }, async () => {
  const result = await runner.run({
    image: IMAGE,
    network: false,
    payload: {
      mode: "snippet",
      files: { "flood/grids.py": "def double(n):\n    return n * 2\n" },
      code: "from flood.grids import double\nprint('doubled', double(4))"
    }
  })
  assert.equal(result.status, "succeeded", result.stderrTail)
  assert.match(result.stdout, /doubled 8/)
}, { timeout: 120_000 })

test("multi-file job: paths escaping the code directory are rejected", { skip: !AVAILABLE }, async () => {
  for (const bad of ["../escape.py", "/tmp/abs.py", "a/./b.py"]) {
    const result = await runner.run({
      image: IMAGE,
      network: false,
      payload: { files: { [bad]: "def run(ctx):\n    return {}\n" }, entry: bad }
    })
    assert.equal(result.status, "failed", bad)
    assert.match(result.stderrTail, /invalid file path/, bad)
  }
}, { timeout: 120_000 })

test("GRIB stack: eccodes writes and cfgrib reads a GRIB2 message", { skip: !AVAILABLE }, async () => {
  const result = await runner.run({
    image: IMAGE,
    network: false,
    payload: {
      mode: "snippet",
      code: `import eccodes, xarray
gid = eccodes.codes_grib_new_from_samples("regular_ll_sfc_grib2")
with open("/tmp/sample.grib2", "wb") as f:
    eccodes.codes_write(gid, f)
eccodes.codes_release(gid)
ds = xarray.open_dataset("/tmp/sample.grib2", engine="cfgrib", backend_kwargs={"indexpath": ""})
print("grib vars", sorted(ds.data_vars), dict(ds.sizes))`
    }
  })
  assert.equal(result.status, "succeeded", result.stderrTail)
  assert.match(result.stdout, /grib vars/)
}, { timeout: 120_000 })

test("forecast and array libraries import (cdsapi, scipy, ecmwf-opendata)", { skip: !AVAILABLE }, async () => {
  const result = await runner.run({
    image: IMAGE,
    network: false,
    payload: {
      mode: "snippet",
      code: `import cdsapi, scipy.ndimage, ecmwf.opendata\nprint("forecast libs ok")`
    }
  })
  assert.equal(result.status, "succeeded", result.stderrTail)
  assert.match(result.stdout, /forecast libs ok/)
}, { timeout: 120_000 })

test("PDF reader: pypdf reads the text of a PDF", { skip: !AVAILABLE }, async () => {
  // Builds a one-page PDF by hand, so the test needs no fixture and no PDF writer
  const code = `
from pypdf import PdfReader

content = b"BT /F1 24 Tf 72 720 Td (Hello PDF) Tj ET"
objects = [
    b"<< /Type /Catalog /Pages 2 0 R >>",
    b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    b"<< /Length %d >>\\nstream\\n" % len(content) + content + b"\\nendstream",
    b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
]
pdf = b"%PDF-1.4\\n"
offsets = []
for number, body in enumerate(objects, start=1):
    offsets.append(len(pdf))
    pdf += b"%d 0 obj\\n" % number + body + b"\\nendobj\\n"
xref = len(pdf)
pdf += b"xref\\n0 %d\\n0000000000 65535 f \\n" % (len(objects) + 1)
for offset in offsets:
    pdf += b"%010d 00000 n \\n" % offset
pdf += b"trailer\\n<< /Size %d /Root 1 0 R >>\\nstartxref\\n%d\\n%%%%EOF\\n" % (len(objects) + 1, xref)
with open("/tmp/hello.pdf", "wb") as f:
    f.write(pdf)

reader = PdfReader("/tmp/hello.pdf")
print("pages", len(reader.pages), "text", reader.pages[0].extract_text())
`
  const result = await runner.run({ image: IMAGE, network: false, payload: { mode: "snippet", code } })
  assert.equal(result.status, "succeeded", result.stderrTail)
  assert.match(result.stdout, /pages 1 text Hello PDF/)
}, { timeout: 120_000 })

test("shell job: bash runs in /work with the image's tools", { skip: !AVAILABLE }, async () => {
  const workDir = await mkdtemp(path.join(tmpdir(), "py-shell-"))
  const result = await runner.run({
    image: IMAGE,
    network: false,
    mounts: { workDir },
    shell: [
      "set -euo pipefail",
      "pwd",
      "[[ -d /work ]] && echo bash-ok",
      "cat > double.py <<'EOF'",
      "import sys",
      "print(int(sys.argv[1]) * 2)",
      "EOF",
      "python3 double.py 21",
      "gdalinfo --version > /dev/null && echo gdal-ok"
    ].join("\n")
  })
  assert.equal(result.status, "succeeded", result.stderrTail)
  assert.equal(result.stdout, "/work\nbash-ok\n42\ngdal-ok\n")
  // The script it wrote stays in the workspace for the next job
  assert.match(await readFile(path.join(workDir, "double.py"), "utf8"), /sys\.argv/)
}, { timeout: 120_000 })

test("shell job: exit code and stderr are the command's own, and stdin is empty", { skip: !AVAILABLE }, async () => {
  const result = await runner.run({
    image: IMAGE,
    network: false,
    // cat prints whatever stdin holds: nothing, though the command itself arrived that way
    shell: "pwd; cat; echo oops >&2; exit 7"
  })
  assert.equal(result.status, "failed")
  assert.equal(result.exitCode, 7)
  // Without /work the command runs in /tmp
  assert.equal(result.stdout, "/tmp\n")
  assert.match(result.stderrTail, /oops/)
}, { timeout: 120_000 })

test("shell job: a command longer than one argument can hold", { skip: !AVAILABLE }, async () => {
  const result = await runner.run({
    image: IMAGE,
    network: false,
    shell: `cat > /tmp/big.txt <<'EOF'\n${"x".repeat(300_000)}\nEOF\nwc -c < /tmp/big.txt`
  })
  assert.equal(result.status, "succeeded", result.stderrTail)
  assert.equal(result.stdout.trim(), "300001")
}, { timeout: 120_000 })

test("shell job: the memory limit is enforced", { skip: !AVAILABLE }, async () => {
  // gVisor's tmpfs lives in sandbox memory, so filling /tmp past memoryMb must kill the job
  const result = await runner.run({
    image: IMAGE,
    network: false,
    limits: { memoryMb: 128, tmpfsMb: 2048, timeoutMs: 60_000 },
    shell: "dd if=/dev/zero of=/tmp/fill bs=1M count=1024 2>/dev/null; echo SURVIVED"
  })
  assert.equal(result.status, "failed")
  assert.equal(result.abortedReason, undefined)
  assert.doesNotMatch(result.stdout, /SURVIVED/)
  assert.match(result.cgroup ?? "", /\/podman-\d+\.scope$/)
}, { timeout: 90_000 })

test("shell job: the command never runs when its limits cannot be applied", { skip: !AVAILABLE }, async () => {
  const workDir = await mkdtemp(path.join(tmpdir(), "py-shell-uncapped-"))
  // A systemctl that always fails stands in for a host where the cap cannot be set
  const fakeBin = await mkdtemp(path.join(tmpdir(), "fake-bin-"))
  await writeFile(path.join(fakeBin, "systemctl"), "#!/bin/sh\nexit 1\n", { mode: 0o755 })
  const savedPath = process.env.PATH
  process.env.PATH = `${fakeBin}:${savedPath}`
  let result
  try {
    result = await runner.run({
      image: IMAGE,
      network: false,
      mounts: { workDir },
      limits: { timeoutMs: 60_000 },
      shell: "touch /work/ran; echo RAN"
    })
  } finally {
    process.env.PATH = savedPath
  }
  assert.equal(result.status, "failed")
  assert.match(result.abortedReason ?? "", /could not be applied/)
  assert.doesNotMatch(result.stdout, /RAN/)
  assert.deepEqual(await readdir(workDir), [])
}, { timeout: 90_000 })

test("shell job: runs with /tmp on disk, beside what earlier jobs left there", { skip: !AVAILABLE }, async () => {
  const tmpDir = await mkdtemp(path.join(tmpdir(), "py-shell-tmp-"))
  for (let i = 0; i < 2; i++) {
    const result = await runner.run({ image: IMAGE, network: false, mounts: { tmpDir }, shell: `echo run-${i}` })
    assert.equal(result.status, "succeeded", result.stderrTail)
    assert.equal(result.stdout, `run-${i}\n`)
  }
}, { timeout: 120_000 })

test("shell job: refused together with command or payload", { skip: !AVAILABLE }, async () => {
  await assert.rejects(runner.run({ image: IMAGE, network: false, shell: "true", command: ["true"] }), /shell or command/)
  await assert.rejects(runner.run({ image: IMAGE, network: false, shell: "true", payload: {} }), /no payload/)
  await assert.rejects(runner.run({ image: IMAGE, network: false, shell: 5 as unknown as string }), /must be a string/)
})
