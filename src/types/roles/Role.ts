export type users = {
	userId: number,
	userFullName: string,
	username: string,
	userEmail: string,
	agentCode: string,
	agentId: string,
	agentName: string,
	clientCode: string,
	tpClientCode: string,
	clientName: string,
	clientDob: string
}

export type roles = {
    roleId: number,
    roleName: string,
    roleActive: string,
    roleDefault: string
}

export type selectedRoles = {
    userRoleId: number;
	userId: number;
	userRolesRlId: {
		roleId: number;
		roleName: string;
		roleActive: boolean;
		roleDefault: boolean;
	};
	userRoleActive: boolean;
}

export type modules = {
    sysAreaId: number,
    sysAreaName: string,
    sysAreaModule: string
}

export type roleModules = {
    roleAreaId: number,
	roleAreaRole: {
		roleId: number,
		roleName: string,
		roleActive: string,
		roleDefault: string
	},
	roleAreaSysArea: {
		sysAreaId: number,
		sysAreaName: string,
		sysAreaModule: string
	},
	roleAreaName: string,
	roleAreaActive: string,
	roleAreaCreate: string,
	roleAreaUpdate: string,
	roleAreaDelete: string,
	roleAreaRead: string
}