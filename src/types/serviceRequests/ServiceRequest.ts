import type { serviceRequestArea } from "./ServiceRequestArea";
import type { serviceRequestType } from "./ServiceRequestType";

export type serviceRequest = {
    servReqId: string,
    servReqType: string,
    servReqUserRequesting: string,
    servReqClientCode: string,
    servReqPolicyCode: string,
    servReqAgentCode: string,
    servReqDescription: string,
    servReqDate: string,
    servReqAssignee: string,
    servReqAssignComments: string,
    servReqStatus: string,
    servReqUpdateDate: string
}

export type clientNotification = {
    notificationCode: number,
    notificationUser: number,
    notificationTitle: string,
    notificationBody: string,
    notificationDate: string,
    notificationStatus: string
}