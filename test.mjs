import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { templates, create, inspect } from "./create.mjs";

for (const [branch, [, required]] of templates) {
  test("copy the complete " + branch + " template", () => {
    const base = mkdtempSync(join(tmpdir(), "template-test-"));
    try {
      const path = join(base, "测试 project");
      const copied = create(branch, path);
      assert.equal(copied.oid, inspect(branch).oid);
      assert.equal(existsSync(join(path, ".git")), false);
      for (const f of required) assert(existsSync(join(path, f)), f);
      const manifest = required.find((f) => f.endsWith("package.json"));
      const value = JSON.parse(readFileSync(join(path, manifest), "utf8"));
      assert.ok(value.scripts.build);
      assert.throws(() => create(branch, path), /目录已存在/);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });
}

test("reject unknown and invalid branch names", () => {
  for (const name of ["", "-b", "main", "../react", "constructor"]) {
    assert.throws(() => inspect(name), /未知模板/);
  }
});
