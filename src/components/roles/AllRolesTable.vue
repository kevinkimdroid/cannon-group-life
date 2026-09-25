<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRolesStore } from '@/stores/roles/Role';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { PencilIcon } from 'vue-tabler-icons';

const store = useRolesStore();

const dialog = ref(false);
const isEdit = ref(false);
const filter = ref('');
const selectedModules = ref<number[]>([]);

const editedRole = ref({
  roleId: null,
  roleName: '',
  roleActive: false,
  roleDefault: false,
});

// Load all roles and modules on mount
onMounted(() => {
  store.fetchSystemRoles();
  store.fetchSystemModules();
});

// Computed values
const getRoles = computed(() => store.roles);
const getModules = computed(() => {
    return store.modules;
});

// Headers for roles table
const roleHeaders = [
  { title: '#', key: 'roleId', sortable: false },
  { title: 'Role Name', key: 'roleName' },
  { title: 'Role Active', key: 'roleActive' },
  { title: 'Role Default', key: 'roleDefault' },
  { title: 'Actions', key: 'actions', sortable: false },
];

// Open dialog for new role
function createRole() {
  isEdit.value = false;
  editedRole.value = {
    roleId: null,
    roleName: '',
    roleActive: false,
    roleDefault: false,
  };
  selectedModules.value = [];
  dialog.value = true;
}

// Open dialog and pre-fill selected modules
async function selectedRole(_: any, row: any) {
    isEdit.value = true;

    const role = row.item;
    editedRole.value = {
        roleId: role.roleId,
        roleName: role.roleName,
        roleActive: role.roleActive,
        roleDefault: role.roleDefault,
    };
    await store.fetchSystemRoleModules(role.roleId);

    // Set selected modules based on roleModules
    selectedModules.value = store.roleModules
        .filter(m => m.roleAreaActive) // ✅ only active modules
        .map(m => Number(m.roleAreaSysArea?.sysAreaId))
        .filter((id): id is number => !isNaN(id));

    dialog.value = true;
}

// Save or update role and module assignment
async function saveRole() {
    try {
        const saved = await store.postSystemRole(editedRole.value);
        const roleId = saved.roleId || editedRole.value.roleId;

        if (isEdit.value && roleId) {
            const modulePayload = selectedModules.value.map(moduleId => ({
                moduleId,
                roleId,
                roleAreaActive: true,
                roleAreaCreate: true,
                roleAreaUpdate: true,
                roleAreaDelete: true,
                roleAreaRead: true,
            }));

            await store.postRoleModules(modulePayload);
            // for (const payload of modulePayload) {
            //     await store.postRoleModules([payload]);
            // }
        }

        await store.fetchSystemRoles();
        dialog.value = false;
    } catch (error) {
        console.error('Save failed:', error);
        alert('An error occurred while saving the role.');
    }
}
</script>

<template>
  <!-- Role Dialog -->
  <v-dialog v-model="dialog" persistent max-width="600px">
    <v-toolbar dark color="primary" style="flex: unset">
      <v-toolbar-title>{{ isEdit ? 'Edit Role' : 'New Role' }}</v-toolbar-title>
      <v-spacer></v-spacer>
      <v-btn icon color="inherit" @click="dialog = false" flat>
        <XIcon  width="20" />
      </v-btn>
    </v-toolbar>
    <v-card>
      <v-card-title>
        <span class="text-h6">{{ isEdit ? 'Edit Role' : 'New Role' }}</span>
      </v-card-title>

      <v-card-text>
        <v-text-field v-model="editedRole.roleName" label="Role Name" required />
        <v-switch v-model="editedRole.roleActive" label="Active?" color="primary" />
        <v-switch v-model="editedRole.roleDefault" label="Default Role?" color="primary" />

        <!-- Module Selection -->
        <div class="mt-4" v-if="isEdit">
          <div class="text-subtitle-1 mb-2"><b>Assign Modules</b></div>
            <v-checkbox
                v-for="module in getModules"
                :key="module.sysAreaId"
                v-model="selectedModules"
                :label="`${module.sysAreaName} - ${module.sysAreaModule}`"
                :value="module.sysAreaId"
                color="primary"
                density="compact"
                hide-details
            />
        </div>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn color="primary" variant="outlined" @click="dialog = false">Cancel</v-btn>
        <v-btn color="primary" variant="elevated" @click="saveRole">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- Roles Table -->
  <v-row>
    <v-col cols="12">
      <UiParentCard title="System Roles" class="mt-6">
        <v-card-title class="d-flex align-center">
          <v-text-field
            v-model="filter"
            prepend-inner-icon="mdi-magnify"
            density="compact"
            label="Search Roles"
            single-line
            flat
            hide-details
            variant="solo-filled"
          />
          <v-spacer />
          <v-btn color="primary" flat @click="createRole">
            <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>
            New Role
          </v-btn>
        </v-card-title>

        <v-data-table
          :headers="roleHeaders"
          :items="getRoles"
          :items-per-page="10"
          v-model:search="filter"
          density="compact"
    class="border rounded-md"
          @click:row="selectedRole"
        >
          <template v-slot:item.actions="{ item }">
            <v-btn icon flat>
              <PencilIcon stroke-width="1.5" size="20" class="text-primary" />
            </v-btn>
          </template>
        </v-data-table>
      </UiParentCard>
    </v-col>
  </v-row>
</template>

<style scoped>
tbody tr:hover {
  background-color: #fbf7f7;
}
</style>
