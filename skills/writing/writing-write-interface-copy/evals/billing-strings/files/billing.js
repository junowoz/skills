// Canceling keeps the plan until the end of the paid period (paidUntil). It can be resumed until then.
// A declined card is never charged. On a network failure the app does not know if the charge went through.
import s from "./strings.json" with { type: "json" };
const t = (key, values = {}) => s[key].replace(/\{(\w+)\}/g, (_, k) => values[k]);

export const seats = (n) => t("seats", { n });
export const renewal = (date) => t("renew", { date: date.toISOString().slice(0, 10) });
export function cancelDialog(plan, paidUntil) {
  return { title: t("cancelTitle"), body: t("cancelBody"), yes: t("cancelYes"), no: t("cancelNo") };
}
export const cancelDone = (plan, paidUntil) => t("cancelDone");
export const paymentError = (kind) => (kind === "declined" ? t("cardDeclined") : t("network"));
// "receiptsOff" is true when the switch is on.
export const receiptsSwitch = { label: t("emailsOff"), key: "receiptsOff" };
export const annualOffer = { decline: t("keep") };
export const noInvoices = () => t("empty");
