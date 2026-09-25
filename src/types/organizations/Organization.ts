import type { country } from "../countries/Country";

export type organization = {
    orgCode: string,
    orgName: string,
    orgPostalAddress: string,
    orgPhysicalAddress: string,
    orgPrimaryTelephone: string,
    orgSecondaryTelephone: string,
    orgMobileTelephone: string,
    orgPin: string,
    orgMoto: string,
    orgWebsite: string,
    orgSchemeName: string,
    orgStatus: string,
    orgActivationDate: string,
    orgDeactivationDate: string,
    orgCountry: country //country Obj
};
