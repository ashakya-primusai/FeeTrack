/** Hardcoded gym logos by owner email */
const LOGOS_BY_EMAIL: Record<string, string> = {
  "test@gmail.com":
    "https://hnfrg9c90v.ufs.sh/f/wV1iKuyVdUBQF1Ec7SmYSWb7cms39jTuCEV6zn4PwlK2iRq0",
};

export function getBusinessLogoUrl(email: string): string | undefined {
  return LOGOS_BY_EMAIL[email.trim().toLowerCase()];
}
