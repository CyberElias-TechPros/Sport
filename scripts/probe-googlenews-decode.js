// Probe: can we resolve modern Google News RSS article links (CBMi... format)?
const b64 = "CBMiwAFBVV95cUxQNHVBWklEdF8yUXo2ZTR3X2JZNE1RbmxrZElGbG9uN3FOQ2dLVl8yWDlpeHV1UUhUT3M2MDU1MTczdnh3ckJYYWY5SzNGWlRMdFlNLW02UjVLYkNsN0tJOWw2LXc4SW9hUEJSeGRRRm1LWEU4enVkUVNjaGJQOU91ckFKS3V5UEp2T0w4N19aWnFUeU50TGdlNW1HbTJQTDcxeWhXWG9sNlFpQnhYWjdabnFXSFVPOVJPaTVWblZWUGI";
// decode base64 -> latin1 so we can scan for any embedded URL string
const buf = Buffer.from(b64, "base64");
console.log("byte length:", buf.length);
console.log("first 8 bytes (hex):", buf.subarray(0, 8).toString("hex"));
// scan for http(s) substrings anywhere in the byte stream
const latin = buf.toString("latin1");
const m = latin.match(/https?:\/\/[^\x00-\x1f\x7f-\xff"]+/g);
console.log("embedded URLs found:", m ? m.length : 0);
if (m) m.slice(0, 10).forEach((u) => console.log("  ", u));
// also try utf8 scan
const utf = buf.toString("utf8");
const m2 = utf.match(/https?:\/\/[^\x00-\x1f\x7f-\xff"\\]+/g);
console.log("utf8-scan URLs:", m2 ? m2.length : 0);
if (m2) m2.slice(0, 10).forEach((u) => console.log("  ", u));
