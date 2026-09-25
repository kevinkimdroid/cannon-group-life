import { createStore } from 'vuex';

export default createStore({
    state: {
        selectedData: null // Store the selected data
    },
    mutations: {
        setSelectedData(state, data) {
            state.selectedData = data;
        }
    },
    actions: {
        updateSelectedData({ commit }, data) {
            commit('setSelectedData', data);
        }
    },
    getters: {
        getSelectedData: (state) => state.selectedData
    }
      
});
