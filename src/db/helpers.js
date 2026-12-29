import crypto from "node:crypto";

export function normalizeEdge(idA, idB) {
  return idA < idB ? [idA, idB] : [idB, idA];
}

export function uid(prefix) {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}

export function safeParseSkills(json) {
  if (Array.isArray(json)) return json;
  try {
    const arr = JSON.parse(json || "[]");
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function mapUserPublic(row, viewerId = null) {
  const canSeeOrg = Boolean(row.share_org) || viewerId === row.id;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    school: row.school,
    batch: row.batch,
    college: row.college || "",
    collegeBatch: row.college_batch || "",
    role: row.role,
    blindTitle: row.blind_title,
    organization: canSeeOrg ? row.organization || "" : "",
    shareOrg: Boolean(row.share_org),
    city: row.city,
    domain: row.domain,
    isAlumni: Boolean(row.is_alumni),
    skills: safeParseSkills(row.skills_json),
    snoozed: Boolean(row.snoozed),
  };
}
