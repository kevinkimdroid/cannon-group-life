// utils/access.ts

export interface RoleModule {
  sysAreaId: number;
  sysAreaName: string;
  sysAreaModule: string;
}

export function hasAccessToArea(
  modules: RoleModule[],
  areaName: string
): boolean {
  return modules.some((mod) => mod.sysAreaName === areaName);
}

export function hasAccessToModule(
  modules: RoleModule[],
  moduleName: string
): boolean {
  return modules.some((mod) => mod.sysAreaModule === moduleName);
}

export function getAccessibleAreas(
  modules: RoleModule[]
): string[] {
  return modules.map((mod) => mod.sysAreaName);
}

export function getAccessibleModules(
  modules: RoleModule[]
): string[] {
  return [...new Set(modules.map((mod) => mod.sysAreaModule))];
}
