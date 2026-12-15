import { checkFwPath, cmpFwVer } from "../fwPaths";

const CE3G = "CANedge3 GNSS";

describe("cmpFwVer", () => {
  it("compares MM.mm.pp numerically", () => {
    expect(cmpFwVer("01.08.05", "01.08.05")).toBe(0);
    expect(cmpFwVer("01.08.02", "01.08.05")).toBe(-1);
    expect(cmpFwVer("01.10.02", "01.09.09")).toBe(1);
  });
});

describe("checkFwPath (CANedge3 GNSS)", () => {
  it.each([
    ["01.07.02", "01.07.03"],
    ["01.07.03", "01.07.07"],
    ["01.07.07", "01.08.05"],
    ["01.08.02", "01.08.05"],
    ["01.08.05", "01.09.01"],
    ["01.08.05", "01.09.02"],
    ["01.09.01", "01.09.02"],
    ["01.09.02", "01.09.04"]
  ])("allows %s -> %s", (from, to) => {
    expect(checkFwPath(CE3G, from, to)).toBeNull();
  });

  it.each([
    ["01.07.02", "01.07.05", "01.07.03"],
    ["01.07.01", "01.08.05", "01.07.03"],
    ["01.07.07", "01.09.01", "01.08.05"],
    ["01.08.02", "01.09.02", "01.08.05"],
    ["01.09.01", "01.09.04", "01.09.02"],
    ["01.08.05", "01.10.02", "01.09.02"]
  ])("blocks %s -> %s (skips %s)", (from, to, step) => {
    const r = checkFwPath(CE3G, from, to);
    expect(r.reason).toContain("Mandatory update step");
    expect(r.reason).toContain(step);
  });

  it("blocks downgrades, including patch-level", () => {
    expect(checkFwPath(CE3G, "01.09.02", "01.09.01").reason).toMatch(/cannot be downgraded/);
    expect(checkFwPath(CE3G, "01.09.02", "01.08.05").reason).toMatch(/cannot be downgraded/);
  });

  it("blocks when the device fw_ver is missing or malformed", () => {
    expect(checkFwPath(CE3G, undefined, "01.09.02").reason).toMatch(/cannot verify/);
    expect(checkFwPath(CE3G, "1.9.1", "01.09.02").reason).toMatch(/cannot verify/);
  });
});

describe("checkFwPath (other device types)", () => {
  it.each(["CANedge1", "CANedge1 GNSS", "CANedge2", "CANedge2 GNSS"])(
    "%s has no mandatory steps in the supported range",
    (type) => {
      expect(checkFwPath(type, "01.07.01", "01.09.03")).toBeNull();
      expect(checkFwPath(type, "01.09.03", "01.09.01")).toBeNull();
      expect(checkFwPath(type, undefined, "01.09.03")).toBeNull();
    }
  );
});
