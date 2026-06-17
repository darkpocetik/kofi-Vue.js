const { createVuetify } = Vuetify;
const { createRouter, createWebHashHistory } = VueRouter;
const { createStore } = Vuex;
const { createI18n } = VueI18n;

const localeMessages = {
    ru: {
        nav: { home: 'Главная', about: 'О нас' },
        header: { title: 'Кофейные планы', subtitle: 'Мы путешествуем по миру, чтобы найти для вас лучший сортовой кофе' },
        buttons: { continue: 'Продолжить', back: 'Вернуться назад' },
        status: { sync: 'Синхронизация тарифов из Vuex...' },
        plans: { 'The Single': 'Одиночный', 'The Curious': 'Любопытный', 'The Addict': 'Зависимый', 'none': 'Ничего не выбрано' },
        about: { title: 'О нашей компании', text: 'Мы обжариваем кофе небольшими батчами и закупаем зерна напрямую у фермеров. Сейчас у нас доступно {count} тарифных планов!', selectedAlert: 'Вы присмотрели тариф:' },
        details: { title: 'Вы выбрали тариф:' }
    },
    en: {
        nav: { home: 'Home', about: 'About' },
        header: { title: 'Coffee Plans', subtitle: 'We travel the world to source the very best single origin coffee for you' },
        buttons: { continue: 'Continue', back: 'Go Back' },
        status: { sync: 'Syncing plans from Vuex...' },
        plans: { 'The Single': 'The Single', 'The Curious': 'The Curious', 'The Addict': 'The Addict', 'none': 'Nothing selected' },
        about: { title: 'About Our Company', text: 'We roast coffee in small batches and buy beans directly from farmers. There are currently {count} subscription plans available!', selectedAlert: 'You have eyed the plan:' },
        details: { title: 'You selected the plan:' }
    }
};

const i18n = createI18n({
    locale: 'ru',
    fallbackLocale: 'en',
    messages: localeMessages
});

const store = createStore({
    state() {
        return {
            products: [],
            selectedPlan: null,
            loading: false
        }
    },
    getters: {
        productsCount(state) {
            return state.products.length;
        },
        getAllProducts(state) {
            return state.products;
        },
        getSelectedPlan(state) {
            return state.selectedPlan;
        },
        isProductsLoading(state) {
            return state.loading;
        }
    },
    actions: {
        fetchProducts({ commit }) {
            commit('SET_LOADING', true);
            setTimeout(() => {
                const loadedCoffee = ['The Single', 'The Curious', 'The Addict'];
                commit('setProducts', loadedCoffee);
                commit('SET_LOADING', false);
            }, 800);
        },
        updateSelectedPlan({ commit }, planName) {
            commit('setSelectedPlan', planName);
        }
    },
    mutations: {
        setProducts(state, productsList) {
            state.products = productsList;
        },
        setSelectedPlan(state, planName) {
            state.selectedPlan = planName;
        },
        SET_LOADING(state, status) {
            state.loading = status;
        }
    }
});

let CoffeeButtonComponent = {
    template: '#coffee-button-template',
    props: {
        disabled: { type: Boolean, default: false }
    }
}

let PlanComponent = {
    template: '#plan-template',
    props: {
        selected: { type: Boolean, default: false }
    },
    methods: {
        select() {
            this.$emit('select')
        }
    }
}

let PlanPickerComponent = {
    components: { 
        'plan': PlanComponent,
        'coffee-button': CoffeeButtonComponent
    },
    template: '#plan-picker-template',
    computed: {
        plans() {
            return this.$store.getters.getAllProducts;
        },
        currentSelectedPlan() {
            return this.$store.getters.getSelectedPlan;
        },
        isLoading() {
            return this.$store.getters.isProductsLoading;
        }
    },
    created() {
        this.$store.dispatch('fetchProducts');
    },
    methods: {
        selectPlan(plan) {
            this.$store.dispatch('updateSelectedPlan', plan);
        },
        goToDetails() {
            const urlSafeName = this.currentSelectedPlan.replace(/\s+/g, '-');
            this.$router.push(`/plan/${urlSafeName}`);
        }
    }
}

let AboutComponent = {
    template: '#about-template',
    computed: {
        currentSelectedPlan() {
            return this.$store.getters.getSelectedPlan;
        },
        totalPlansAvailable() {
            return this.$store.getters.productsCount;
        }
    }
}

let PlanDetailComponent = {
    template: '#plan-detail-template',
    computed: {
        selectedPlanInStore() {
            const plan = this.$store.getters.getSelectedPlan;
            return plan ? this.$t('plans.' + plan) : this.$t('plans.none');
        }
    },
    methods: {
        goBack() {
            this.$router.go(-1);
        }
    }
}

const router = createRouter({
    history: createWebHashHistory(),
    routes: [
        { path: '/', component: PlanPickerComponent },
        { path: '/about', component: AboutComponent },
        { path: '/plan/:id', component: PlanDetailComponent }
    ]
});

const vuetify = createVuetify();
const app = Vue.createApp({});

app.use(i18n);
app.use(store);   
app.use(router);  
app.use(vuetify); 

app.mount('#app');
