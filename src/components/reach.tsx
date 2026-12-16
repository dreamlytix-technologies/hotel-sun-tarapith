import { site } from "@/lib/site";

/** Sample contact details are shown as plain text so nobody calls or writes to them. */
export const PhoneText = () => site.sample ? <>{site.phone}</> : <a className="link" href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a>;
export const EmailText = () => site.sample ? <>{site.email}</> : <a className="link" href={`mailto:${site.email}`}>{site.email}</a>;
