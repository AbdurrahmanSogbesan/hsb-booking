const COMMON_DOMAINS = ["gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "icloud.com"];

// Real mail domains one edit away from a common one, so they are never "corrected".
const REAL_LOOKALIKES = new Set(["mail.com", "email.com", "ymail.com"]);

// True for exactly one added, missing or changed letter, or two neighbouring letters swapped.
function isOneEditAway(typed: string, target: string) {
  if (typed === target) return false;
  const lengthGap = typed.length - target.length;
  if (Math.abs(lengthGap) > 1) return false;

  let index = 0;
  while (index < typed.length && typed[index] === target[index]) index++;

  if (lengthGap === 1) return typed.slice(index + 1) === target.slice(index);
  if (lengthGap === -1) return typed.slice(index) === target.slice(index + 1);
  if (typed.slice(index + 1) === target.slice(index + 1)) return true;
  return (
    typed[index] === target[index + 1] &&
    typed[index + 1] === target[index] &&
    typed.slice(index + 2) === target.slice(index + 2)
  );
}

// "ada@gmial.com" gives "ada@gmail.com". Anything else, including a correct or unknown
// domain, gives null.
export function suggestEmail(email: string) {
  const trimmed = email.trim();
  const at = trimmed.lastIndexOf("@");
  if (at < 1) return null;

  const domain = trimmed.slice(at + 1).toLowerCase();
  if (REAL_LOOKALIKES.has(domain)) return null;

  const fix = COMMON_DOMAINS.find((common) => isOneEditAway(domain, common));
  return fix ? `${trimmed.slice(0, at)}@${fix}` : null;
}
