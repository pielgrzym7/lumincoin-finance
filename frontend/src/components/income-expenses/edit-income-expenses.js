import {HttpUtils} from "../../utils/http-utils";

export class EditIncomeExpenses {
    constructor(openNewRoute) {

        console.log('edit-income-expenses')
        this.openNewRoute = openNewRoute;
        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');
        if (!id) {
            return this.openNewRoute('/');
        }

        this.typeSelectElement = document.getElementById('type-select');
        this.categorySelectElement = document.getElementById('category-select');
        this.amountInputElement = document.getElementById('amount-input');
        this.dateInputElement = document.getElementById('date-input');
        this.commentInputElement = document.getElementById('comment-input');
        this.amountInputErrorElement = document.getElementById('amount-input-error');
        this.dateInputErrorElement = document.getElementById('date-input-error');
        this.commentInputErrorElement = document.getElementById('comment-input-error');
        this.cancelButtonInputElement = document.getElementById('cancel-button');

        this.cancelButtonInputElement.addEventListener('click', () => {
            this.openNewRoute('/income-expenses/income-expenses');
        });
        const activeBtn = document.querySelector('.income-expenses-tabs .nav-link.active');
        if (activeBtn) {
            activeBtn.click();
        }
        document.getElementById('update-button').addEventListener('click', this.updateIncomesExpenses.bind(this));

        this.init(id).then();
    }


    async init(id) {
        const orderData = await this.getIncomesExpenses(id);
        if (orderData) {
            this.showInfo(orderData);
            await this.updateCategories(orderData.type, orderData.category);
        }
    }

    async updateCategories(type, category) {
        if (type === 'income') {
            await this.getIncomesCategory(category);
        } else if (type === 'expense') {
            await this.getExpensesCategory(category);
        }
    }

    async getIncomesExpenses(id) {
        const result = await HttpUtils.request('/operations/' + id);

        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Доходов и расходов!');
        }

        this.incomesExpensesOriginalData = result.response;
        return result.response;
    }


    async getIncomesCategory(currentCategoryId) {
        const result = await HttpUtils.request('/categories/income');

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response || (result.response && result.response.error)) {
            console.log(result.response.message);
            return alert('Возникла ошибка при запросе Доходов!');
        }

        this.CategorySelect(result.response, currentCategoryId);
    }


    async getExpensesCategory(currentCategoryId) {
        const result = await HttpUtils.request('/categories/expense');

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response || (result.response && result.response.error)) {
            console.log(result.response.message);
            return alert('Возникла ошибка при запросе Расходов!');
        }

        this.CategorySelect(result.response, currentCategoryId);
    }


    CategorySelect(categories, currentCategoryId) {
        this.categorySelectElement.innerHTML = '';

        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.innerText = category.title;
            if (currentCategoryId === category.title) {
                option.selected = true;
            }
            this.categorySelectElement.appendChild(option);
        });
    }


    showInfo(info) {
        this.typeSelectElement.value = info.type;
        this.amountInputElement.value = info.amount;
        this.dateInputElement.value = info.date;
        this.commentInputElement.value = info.comment;
    }

    validateForm() {
        let isValid = true;

        if (this.amountInputElement.value) {
            this.amountInputElement.classList.remove('is-invalid');
            this.amountInputErrorElement.style.display = 'none';
        } else {
            this.amountInputElement.classList.add('is-invalid');
            this.amountInputErrorElement.style.display = 'flex';
            isValid = false;
        }

        if (this.dateInputElement.value) {
            this.dateInputElement.classList.remove('is-invalid');
            this.dateInputErrorElement.style.display = 'none';
        } else {
            this.dateInputElement.classList.add('is-invalid');
            this.dateInputErrorElement.style.display = 'flex';
            isValid = false;
        }

        if (this.commentInputElement.value) {
            this.commentInputElement.classList.remove('is-invalid');
            this.commentInputErrorElement.style.display = 'none';
        } else {
            this.commentInputElement.classList.add('is-invalid');
            this.commentInputErrorElement.style.display = 'flex';
            isValid = false;
        }

        return isValid;
    }

    async updateIncomesExpenses(e) {
        e.preventDefault();

        if (this.validateForm()) {

            const changedData = {};
            console.log(changedData)

            if (((this.typeSelectElement.value !== this.incomesExpensesOriginalData.type)) || ((this.typeSelectElement.value === this.incomesExpensesOriginalData.type))) {
                changedData.type = this.typeSelectElement.value;
            }

            if (((Number(this.categorySelectElement.value) !== this.incomesExpensesOriginalData.category_id)) || ((Number(this.categorySelectElement.value) === this.incomesExpensesOriginalData.category_id))) {
                changedData.category_id = Number(this.categorySelectElement.value);
            }

            if ((Number(this.amountInputElement.value) !== Number(this.incomesExpensesOriginalData.amount)) || (Number(this.amountInputElement.value) === Number(this.incomesExpensesOriginalData.amount))) {
                changedData.amount = parseInt(this.amountInputElement.value);
            }

            if (((this.dateInputElement.value !== this.incomesExpensesOriginalData.date)) || ((this.dateInputElement.value === this.incomesExpensesOriginalData.date))) {
                changedData.date = this.dateInputElement.value;
            }
            if (((this.commentInputElement.value !== this.incomesExpensesOriginalData.comment)) || ((this.commentInputElement.value === this.incomesExpensesOriginalData.comment))) {
                changedData.comment = this.commentInputElement.value;
            }

            if (Object.keys(changedData).length > 0) {
                const result = await HttpUtils.request('/operations/' + this.incomesExpensesOriginalData.id, 'PUT', true, changedData);

                if (result.redirect) {
                    return this.openNewRoute(result.redirect);
                }


                if (result.error || !result.response || (result.response && result.response.error)) {
                    return alert('Возникла ошибка при редактировании данных Дохода и Расхода');
                }

                return this.openNewRoute('/income-expenses/income-expenses');
            }

        }
    }


}