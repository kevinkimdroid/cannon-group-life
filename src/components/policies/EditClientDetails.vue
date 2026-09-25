<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps({
    client: {
        type: Object,
        required: true
    },
    umbrellaType: {
        type: String,
        required: true
    },
    agentsList: {
        type: Array,
        default: () => []
    },
    gender: {
        type: Array,
        default: () => []
    }
})

const emit = defineEmits(['save', 'cancel'])

const isValid = ref(false)

const form = ref({
    entityCode: props.client?.entityCode ?? 0,
    clientCode: props.client?.clientCode ?? 0,

    title: props.client?.entityTitle ?? '',
    surname: props.client?.entitySurname ?? '',
    otherNames: props.client?.entityOtherNames ?? '',
    gender: props.client?.entityGender ?? '',

    email: props.client?.entityEmail ?? '',
    dateOfBirth: props.client?.entityDateOfBirth
        ? props.client.entityDateOfBirth.split('T')[0]
        : '',

    primaryTelephone: props.client?.entityPrimaryTelephone ?? '',
    secondaryTelephone: props.client?.entitySecondaryTelephone ?? '',

    physicalAddress: props.client?.entityPhysicalAddress ?? '',
    postalAddress: props.client?.entityPostalAddress ?? '',

    idNumber: props.client?.entityIDNumber ?? '',
    registrationNumber: props.client?.entityIDNumber ?? '',

    pinNumber: props.client?.entityPIN ?? '',

    corporateName: props.client?.entityCorporationName ?? '',
    industry: props.client?.entityIndustry ?? '',
    rbaNumber: props.client?.entityRbaNumber ?? '',

    agentCode: props.client?.entityAgentCode ?? ''
})

const saveClient = () => {
    emit('save', form.value)
}
</script>

<template>
    <v-card flat>
        <v-card-title>
            Edit Client Details
        </v-card-title>

        <v-card-text>
            <v-card flat>
                <h6 class="text-h6 mb-3">Client Information</h6>

                <!-- Individual Client -->
                <v-form
                    ref="formRef"
                    v-model="isValid"
                    v-if="props.umbrellaType === 'I'"
                >
                    <v-row>
                        <v-col cols="12" md="4">
                            <v-label>Title</v-label>
                            <v-text-field
                                v-model="form.title"
                                variant="outlined"
                                :rules="[v => !!v || 'Title is required']"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>Surname</v-label>
                            <v-text-field
                                v-model="form.surname"
                                variant="outlined"
                                :rules="[v => !!v || 'Surname is required']"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>Other Names</v-label>
                            <v-text-field
                                v-model="form.otherNames"
                                variant="outlined"
                                :rules="[v => !!v || 'Other names are required']"
                            />
                        </v-col>
                    </v-row>

                    <v-row>
                        <v-col cols="12" md="4">
                            <v-label>Gender</v-label>
                            <v-select
                                v-model="form.gender"
                                :items="gender"
                                item-title="gender"
                                item-value="abbr"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>Email Address</v-label>
                            <v-text-field
                                v-model="form.email"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>Date of Birth</v-label>
                            <v-text-field
                                v-model="form.dateOfBirth"
                                type="date"
                                variant="outlined"
                            />
                        </v-col>
                    </v-row>

                    <v-row>
                        <v-col cols="12" md="4">
                            <v-label>Primary Telephone Number</v-label>
                            <v-text-field
                                v-model="form.primaryTelephone"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>Secondary Telephone Number</v-label>
                            <v-text-field
                                v-model="form.secondaryTelephone"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>Physical Address</v-label>
                            <v-text-field
                                v-model="form.physicalAddress"
                                variant="outlined"
                            />
                        </v-col>
                    </v-row>

                    <v-row>
                        <v-col cols="12" md="4">
                            <v-label>Postal Address</v-label>
                            <v-text-field
                                v-model="form.postalAddress"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>ID Number</v-label>
                            <v-text-field
                                v-model="form.idNumber"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>PIN Number</v-label>
                            <v-text-field
                                v-model="form.pinNumber"
                                variant="outlined"
                            />
                        </v-col>
                    </v-row>

                    <v-row>
                        <v-col cols="12" md="4">
                            <v-label>Agent Name</v-label>
                            <v-autocomplete
                                v-model="form.agentCode"
                                :items="agentsList"
                                item-title="label"
                                item-value="value"
                                variant="outlined"
                            />
                        </v-col>
                    </v-row>
                </v-form>

                <!-- Corporate Client -->
                <v-form
                    ref="formRef"
                    v-model="isValid"
                    v-if="props.umbrellaType === 'C'"
                >
                    <v-row>
                        <v-col cols="12" md="4">
                            <v-label>Corporate Name</v-label>
                            <v-text-field
                                v-model="form.corporateName"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>Corporate Name</v-label>
                            <v-text-field
                                v-model="form.corporateName"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>Email Address</v-label>
                            <v-text-field
                                v-model="form.email"
                                variant="outlined"
                            />
                        </v-col>
                    </v-row>

                    <v-row>
                        <v-col cols="12" md="4">
                            <v-label>Date of Birth</v-label>
                            <v-text-field
                                v-model="form.dateOfBirth"
                                type="date"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>Primary Telephone Number</v-label>
                            <v-text-field
                                v-model="form.primaryTelephone"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>Secondary Telephone Number</v-label>
                            <v-text-field
                                v-model="form.secondaryTelephone"
                                variant="outlined"
                            />
                        </v-col>
                    </v-row>

                    <v-row>
                        <v-col cols="12" md="4">
                            <v-label>Physical Address</v-label>
                            <v-text-field
                                v-model="form.physicalAddress"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>Postal Address</v-label>
                            <v-text-field
                                v-model="form.postalAddress"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>Registration Number</v-label>
                            <v-text-field
                                v-model="form.registrationNumber"
                                variant="outlined"
                            />
                        </v-col>
                    </v-row>

                    <v-row>
                        <v-col cols="12" md="4">
                            <v-label>PIN Number</v-label>
                            <v-text-field
                                v-model="form.pinNumber"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>Industry</v-label>
                            <v-text-field
                                v-model="form.industry"
                                variant="outlined"
                            />
                        </v-col>

                        <v-col cols="12" md="4">
                            <v-label>RBA Number</v-label>
                            <v-text-field
                                v-model="form.rbaNumber"
                                variant="outlined"
                            />
                        </v-col>
                    </v-row>

                    <v-row>
                        <v-col cols="12" md="4">
                            <v-label>Agent Name</v-label>
                            <v-autocomplete
                                v-model="form.agentCode"
                                :items="agentsList"
                                item-title="label"
                                item-value="value"
                                variant="outlined"
                            />
                        </v-col>
                    </v-row>
                </v-form>
            </v-card>
        </v-card-text>

        <v-card-actions class="mt-4">
            <v-spacer />

            <v-btn
                variant="outlined"
                @click="emit('cancel')"
            >
                Cancel
            </v-btn>

            <v-btn
                color="primary"
                @click="saveClient"
            >
                Save Changes
            </v-btn>
        </v-card-actions>
    </v-card>
</template>

