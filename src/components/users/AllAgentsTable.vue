<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useRolesStore } from '@/stores/roles/Role';
import { useAuthStore } from '@/stores/sys-auth/authenticate';
import { PencilIcon } from 'vue-tabler-icons';

const store = useRolesStore();
const storeUser = useAuthStore();

onMounted(() => {
    store.fetchSystemUsers('A');
    store.fetchSystemRoles();
});

const getUsers = computed(() => store.users);
const getRoles = computed(() => store.roles);

const userHeaders = ref<any[]>([
    { title: "#", align: 'start', sortable: false, key: 'userId' },
    { title: 'Full Name', align: 'start', key: 'userFullName' },
    { title: 'Email Address', align: 'start', key: 'userEmail' },
    { title: 'Date of Birth', align: 'start', key: 'clientDob' },
    { title: 'Username', align: 'start', key: 'username' },
    { title: 'Actions', align: 'end', key: 'actions', sortable: false },
]);

const filtrable = ref('');
const dialogCreate = ref(false);
const dialogEdit = ref(false);

const selectedRoles = ref<number[]>([]);

const newUser = ref({
    userFullName: '',
    email: '',
    userName: '',
    password: '',
    agentCode: 0,
});

const editedUser = ref({
    userId: null,
    userFullName: '',
    username: '',
    userEmail: '',
    password: '',
    userActive: false,
    userDefault: false,
});

const rules = {
    required: (value: string) => !!value || 'This field is required',
    email: (value: string) =>
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(value) || 'Invalid email',
    min: (v: string) => (v.length >= 6) || 'Minimum 6 characters',
};

function createUser() {
    newUser.value = {
        userFullName: '',
        email: '',
        userName: '',
        password: '',
        agentCode: 0,
    };
    selectedRoles.value = [];
    dialogCreate.value = true;
}

async function selectedUser(event: any, row: any) {
    const user = row.item;

    editedUser.value = {
        userId: user.userId,
        userFullName: user.userFullName || '',
        username: user.username || '',
        userEmail: user.userEmail || '',
        password: '',
        userActive: user.userActive,
        userDefault: user.userDefault,
    };

    await store.fetchUserRoles(user.userId);

    selectedRoles.value = store.selectedRoles
        .map(r => r.userRolesRlId?.roleId)
        .filter((id): id is number => !!id);
    console.log(selectedRoles.value);

    dialogEdit.value = true;
}

async function saveNewUser() {
    try {
        await storeUser.registerSystemUser(newUser.value);
        await store.fetchSystemUsers('A');

        const createdUser = store.users.find(u =>
            u.username === newUser.value.userName || u.userEmail === newUser.value.email
        );

        if (!createdUser || !createdUser.userId) {
            throw new Error("User ID could not be determined after creation.");
        }

        const userId = createdUser.userId;

        const userRolesPayload = selectedRoles.value.map(roleId => ({
            roleId,
            userId,
            roleActive: true,
        }));

        await store.postUserRoles(userRolesPayload);
        dialogCreate.value = false;
    } catch (error) {
        console.error("Failed to create user:", error);
        alert("Something went wrong while creating the user.");
    }
}

async function saveEditedUser() {
    try {
        const userRolesPayload = selectedRoles.value.map(roleId => ({
            roleId,
            userId: editedUser.value.userId,
            roleActive: true,
        }));

        await store.postUserRoles(userRolesPayload);
        await store.fetchSystemUsers('A');
        dialogEdit.value = false;
    } catch (error) {
        console.error("Failed to update user:", error);
        alert("Something went wrong while editing the user.");
    }
}
</script>

<template>
    <!-- Create Dialog -->
    <v-dialog v-model="dialogCreate" persistent max-width="600px">
        <v-card>
            <v-card-title>
                <span class="text-h6">New User</span>
            </v-card-title>

            <v-card-text>
                <v-text-field v-model="newUser.userFullName" label="Full Name" :rules="[rules.required]" required />
                <v-text-field v-model="newUser.userName" label="Username" :rules="[rules.required]" required />
                <v-text-field v-model="newUser.email" label="Email Address" :rules="[rules.required, rules.email]" required />
                <v-text-field v-model="newUser.password" label="Password" type="password" :rules="[rules.required, rules.min]" required />

                <v-select
                    v-model="selectedRoles"
                    :items="getRoles"
                    item-title="roleName"
                    item-value="roleId"
                    label="Assign Roles"
                    multiple
                    chips
                />
            </v-card-text>

            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" variant="outlined" @click="dialogCreate = false">Cancel</v-btn>
                <v-btn color="primary" variant="elevated" @click="saveNewUser">Save</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>

    <!-- Edit Dialog -->
    <v-dialog v-model="dialogEdit" persistent max-width="600px">
        <v-card>
            <v-card-title>
                <span class="text-h6">Edit User</span>
            </v-card-title>

            <v-card-text>
                <v-text-field v-model="editedUser.userFullName" label="Full Name" :rules="[rules.required]" required />
                <v-text-field v-model="editedUser.username" label="Username" :rules="[rules.required]" required />
                <v-text-field v-model="editedUser.userEmail" label="Email Address" :rules="[rules.required, rules.email]" required />

                <v-select
                    v-model="selectedRoles"
                    :items="getRoles"
                    item-title="roleName"
                    item-value="roleId"
                    label="Assign Roles"
                    multiple
                    chips
                />
            </v-card-text>

            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" variant="outlined" @click="dialogEdit = false">Cancel</v-btn>
                <v-btn color="primary" variant="elevated" @click="saveEditedUser">Save</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>

    <!-- Table & Controls -->
    <v-row>
        <v-col cols="12">
            <UiParentCard title="System Users" class="mt-6">
                <v-card-title class="d-flex align-center">
                    <v-text-field
                        v-model="filtrable"
                        prepend-inner-icon="mdi-magnify"
                        density="compact"
                        label="Search Users"
                        single-line flat hide-details variant="solo-filled"
                    />
                    <v-spacer />
                    <v-btn color="primary" flat @click="createUser">
                        <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>
                        New User
                    </v-btn>
                </v-card-title>

                <v-data-table
                    items-per-page="10"
                    :headers="userHeaders"
                    :items="getUsers"
                    v-model:search="filtrable"
                    density="compact"
    class="border rounded-md"
                >
                    <template v-slot:item.actions="{ item }">
                        <v-btn icon flat @click.stop="selectedUser($event, { item })">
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
