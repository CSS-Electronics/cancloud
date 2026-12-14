// CANedge Docs "Mandatory update steps" within the supported 01.07+ range
// (CE1/CE2 steps end at 01.04; CE1G/CE2G have none)
export const MANDATORY_FW_STEPS = {
  "CANedge3 GNSS": ["01.07.03", "01.08.05", "01.09.02"]
};

export const NO_DOWNGRADE = ["CANedge3 GNSS"];

const FW_VER = /^(\d{2})\.(\d{2})\.(\d{2})$/;

const parseFwVer = (v) => {
  const m = FW_VER.exec(v || "");
  return m ? [+m[1], +m[2], +m[3]] : null;
};

// numeric MM.mm.pp compare: -1 / 0 / 1
export const cmpFwVer = (a, b) => {
  const pa = parseFwVer(a);
  const pb = parseFwVer(b);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] < pb[i] ? -1 : 1;
  }
  return 0;
};

// Returns { reason } if updating fromFwVer -> toFwVer would skip a mandatory
// step or downgrade a device that cannot be downgraded, otherwise null.
export const checkFwPath = (deviceType, fromFwVer, toFwVer) => {
  const steps = MANDATORY_FW_STEPS[deviceType] || [];
  const noDowngrade = NO_DOWNGRADE.includes(deviceType);
  if (!steps.length && !noDowngrade) return null;

  if (!parseFwVer(fromFwVer)) {
    return {
      reason:
        "Device has not reported a valid firmware version (fw_ver: " +
        (fromFwVer || "missing") +
        ") - cannot verify the mandatory update path"
    };
  }
  if (!parseFwVer(toFwVer)) {
    return { reason: "Unrecognized firmware version (" + toFwVer + ")" };
  }

  if (noDowngrade && cmpFwVer(toFwVer, fromFwVer) < 0) {
    return { reason: deviceType + " firmware cannot be downgraded" };
  }

  const skipped = steps.find(
    (step) => cmpFwVer(fromFwVer, step) < 0 && cmpFwVer(toFwVer, step) > 0
  );
  if (skipped) {
    return {
      reason:
        "Mandatory update step: this " +
        deviceType +
        " must first be updated to firmware " +
        skipped +
        " (from " +
        fromFwVer +
        ")"
    };
  }
  return null;
};
