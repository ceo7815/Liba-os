/** Off unless the operator sets the variable to exactly "1". */
export function officeLiveReadEnabled(): boolean {
  return process.env.OFFICE_LIVE_READ === "1";
}

export function voicenterDialEnabled(): boolean {
  return process.env.OFFICE_VOICENTER_DIAL === "1";
}

export function surenseOfficeReadEnabled(): boolean {
  return process.env.OFFICE_SURENSE_READ === "1";
}
