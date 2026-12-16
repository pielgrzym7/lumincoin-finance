import {HttpUtils} from "../../utils/http-utils";

export class CreateIncomeExpenses {
    constructor(openNewRoute) {

        console.log('create-income-expenses')
        this.openNewRoute = openNewRoute;

        this.typeSelectElement = document.getElementById('type-select');
        this.categorySelectElement = document.getElementById('category-select');
        this.amountInputElement = document.getElementById('amount-input');
        this.dateInputElement = document.getElementById('date-input');
        this.commentInputElement = document.getElementById('comment-input');
        this.amountInputErrorElement = document.getElementById('amount-input-error');
        this.dateInputErrorElement = document.getElementById('date-input-error');
        this.commentInputErrorElement = document.getElementById('comment-input-error');
        this.cancelButtonInputElement = document.getElementById('cancel-button');
        this.createIncomeButton = document.getElementById('create-button');

        const params = new URLSearchParams(location.search);
        const defaultType = params.get('type') || 'income'; // тип по умолчанию из квери параметра
        this.typeSelectElement.value = defaultType;

        this.getCategories(defaultType).then();

        this.typeSelectElement.addEventListener('change', this.onTypeChange.bind(this));

        if (this.createIncomeButton) {
            this.createIncomeButton.addEventListener('click', this.saveIncomesExpenses.bind(this));
        }
        if (this.cancelButtonInputElement) {
            this.cancelButtonInputElement.addEventListener('click', () => {
                this.openNewRoute('/income-expenses/income-expenses');
            })
        }
    }

    async onTypeChange() {
        const selectedType = this.typeSelectElement.value;
        await this.getCategories(selectedType);
    }

    async getCategories(type) {
        const result = await HttpUtils.request(`/categories/${type}`);
        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert(`Возникла ошибка при запросе категорий ${type === 'income' ? 'доходов' : 'расходов'}`);
        }

        this.categorySelectElement.innerHTML = '';
        const categories = result.response;
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.innerText = category.title;
            this.categorySelectElement.appendChild(option);
        });
    }

    validateForm() {

        let isValid = true;
        if (!this.amountInputElement.value || !Number.isFinite(Number(this.amountInputElement.value)) || Number(this.amountInputElement.value) <= 0) { // Number.isFinite - чтобы только числовое значение было
            this.amountInputElement.classList.add('is-invalid');
            this.amountInputErrorElement.style.display = 'flex';
            isValid = false;
        } else {
            this.amountInputElement.classList.remove('is-invalid');
            this.amountInputErrorElement.style.display = 'none';

        }

        if (!this.dateInputElement.value) {
            this.dateInputElement.classList.add('is-invalid');
            this.dateInputErrorElement.style.display = 'flex';
            isValid = false;
        } else {
            this.dateInputElement.classList.remove('is-invalid');
            this.dateInputErrorElement.style.display = 'none';

        }

        if (!this.commentInputElement.value.trim()) {
            this.commentInputElement.classList.add('is-invalid');
            this.commentInputErrorElement.style.display = 'flex';
            isValid = false;
        } else {
            this.commentInputElement.classList.remove('is-invalid');
            this.commentInputErrorElement.style.display = 'none';

        }

        return isValid;
    }

    async saveIncomesExpenses(e) {
        e.preventDefault();

        if (this.validateForm()) {

            const createData = {
                type: this.typeSelectElement.value,
                amount: Number(this.amountInputElement.value),
                date: this.dateInputElement.value,
                category_id: Number(this.categorySelectElement.value),
                comment: this.commentInputElement.value,
            };

            const result = await HttpUtils.request('/operations', 'POST', true, createData);

            if (result.redirect) {
                return this.openNewRoute(result.redirect);
            }


            if (result.error || !result.response || (result.response && result.response.error)) {
                return alert('Возникла ошибка при создании расхода/дохода');
            }

            return this.openNewRoute('/income-expenses/income-expenses');

        }
    }
}