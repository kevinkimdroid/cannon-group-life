import type { client } from "../clients/Client";
import type { product, productUmbrellaScheme } from "../products/Product";

export type policy = {
    policyCode: string,
    policyEndCode: string,
    policyClient: {
      clientCode: string,
      entityTitle: string,
      entitySurname: string,
      entityOtherNames: string,
      entityGender: string,
      entityEmail: string,
      entityDateOfBirth: string,
      entityPrimaryTelephone: string,
      entitySecondaryTelephone: string,
      entityPhysicalAddress: string,
      entityPostalAddress: string,
      entityIDNumber: string,
      entityPIN: string
    },
    policyProductCode: string,
    policyProductName: string,
    policySchemeName: string,
    policyEffectiveDate: string,
    policyNumber: string,
    policyMaturityDate: string,
    policyTerm: string,
    policyStatus: string,
    policyDateSigned: string,
    policyPaymentMethod: string,
    policyPaymentFrequency: string,
    policyAgentCode: string,
    policyAgentName: string,
    policyMember: {
      pmemCode: string,
      pmemClient: {
        clientCode: string,
        entityTitle: string,
        entitySurname: string,
        entityOtherNames: string,
        entityGender: string,
        entityEmail: string,
        entityDateOfBirth: string,
        entityPrimaryTelephone: string,
        entitySecondaryTelephone: string,
        entityPhysicalAddress: string,
        entityPostalAddress: string,
        entityIDNumber: string,
        entityPIN: string
      },
      polMemEffectiveDate: string,
      polMemDateInactivated: string,
      polMemPaymentFrequency: string,
      polMemRetireAge: string,
      polMemMonthlySalary: string,
      polMemEmplyeContriType: string,
      polMemEmplyeContri: string,
      polMemEmplyrContriType: string,
      polMemEmplyrContri: string
    }
};

export type policyPremiums = {
    premiumPaid: number,
    premiumDue: number,
    loanOs: number,
    surrVal: number,
    policyVal: number
};