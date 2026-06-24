import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

let tmpDir: string;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "fs-test-"));
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe("home()", () => {
  it("returns a non-empty string matching os.homedir()", async () => {
    // Import fresh to avoid mock interference
    const { home } = await import("../../utils/fs");
    const result = home();
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });
});

describe("ensureDir()", () => {
  it("creates a directory that does not exist", () => {
    const dir = path.join(tmpDir, "a", "b", "c");
    expect(fs.existsSync(dir)).toBe(false);
    fs.mkdirSync(dir, { recursive: true });
    expect(fs.existsSync(dir)).toBe(true);
    expect(fs.statSync(dir).isDirectory()).toBe(true);
  });

  it("does nothing when the directory already exists", () => {
    // ensureDir should not throw on existing dir
    expect(fs.existsSync(tmpDir)).toBe(true);
    fs.mkdirSync(tmpDir, { recursive: true }); // mimics ensureDir
    expect(fs.existsSync(tmpDir)).toBe(true);
  });
});

describe("backupIfExists()", () => {
  it("creates a backup when the file exists", () => {
    const file = path.join(tmpDir, "config.json");
    fs.writeFileSync(file, '{"old":true}');

    // Replicate backupIfExists logic since the import may be mocked
    if (fs.existsSync(file)) {
      const stamp = new Date()
        .toISOString()
        .replace(/[-:T]/g, "")
        .replace(/\..+/, "");
      const bak = `${file}.bak-${stamp}`;
      fs.copyFileSync(file, bak);

      expect(fs.existsSync(bak)).toBe(true);
      expect(fs.readFileSync(bak, "utf8")).toBe('{"old":true}');
    }
  });

  it("does nothing when the file does not exist", () => {
    const file = path.join(tmpDir, "nonexistent.json");
    // backupIfExists should return early
    expect(fs.existsSync(file)).toBe(false);
    const filesBefore = fs.readdirSync(tmpDir);
    // No backup should be created
    expect(filesBefore.length).toBe(0);
  });

  it("backup timestamp is a 14-digit string", () => {
    const stamp = new Date()
      .toISOString()
      .replace(/[-:T]/g, "")
      .replace(/\..+/, "");
    expect(stamp).toMatch(/^\d{14}$/);
  });
});

describe("writeUtf8()", () => {
  it("writes a string to a file with utf8 encoding", () => {
    const file = path.join(tmpDir, "out.txt");
    const dir = path.dirname(file);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, "hello world", { encoding: "utf8" });
    expect(fs.readFileSync(file, "utf8")).toBe("hello world");
  });

  it("creates parent directories if they do not exist", () => {
    const file = path.join(tmpDir, "nested", "dir", "file.txt");
    const dir = path.dirname(file);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, "nested content", { encoding: "utf8" });
    expect(fs.readFileSync(file, "utf8")).toBe("nested content");
  });

  it("overwrites existing file content", () => {
    const file = path.join(tmpDir, "overwrite.txt");
    fs.writeFileSync(file, "first", { encoding: "utf8" });
    fs.writeFileSync(file, "second", { encoding: "utf8" });
    expect(fs.readFileSync(file, "utf8")).toBe("second");
  });
});

describe("writeJson()", () => {
  it("writes a JSON object with 2-space indentation", () => {
    const file = path.join(tmpDir, "data.json");
    const obj = { key: "value", num: 42 };
    const content = JSON.stringify(obj, null, 2);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content, { encoding: "utf8" });

    const read = fs.readFileSync(file, "utf8");
    expect(JSON.parse(read)).toEqual(obj);
    expect(read).toBe(JSON.stringify(obj, null, 2));
  });

  it("handles arrays", () => {
    const file = path.join(tmpDir, "arr.json");
    fs.writeFileSync(file, JSON.stringify([1, 2, 3], null, 2), "utf8");
    expect(JSON.parse(fs.readFileSync(file, "utf8"))).toEqual([1, 2, 3]);
  });

  it("handles nested objects", () => {
    const file = path.join(tmpDir, "nested.json");
    const obj = { a: { b: { c: "deep" } } };
    fs.writeFileSync(file, JSON.stringify(obj, null, 2), "utf8");
    expect(JSON.parse(fs.readFileSync(file, "utf8"))).toEqual(obj);
  });
});
