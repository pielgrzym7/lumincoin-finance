import {HttpUtils} from "../../utils/http-utils";

export class EditExpenses {
    constructor(openNewRoute) {

        console.log('edit-expenses')
        this.openNewRoute = openNewRoute;
        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');
        if (!id) {
            return this.openNewRoute('/');
        }
        this.editExpenseInputElement = document.getElementById('edit-expenses-input');
        this.saveButtonInputElement = document.getElementById('save-button');
        this.cancelButtonInputElement = document.getElementById('cancel-button');
        this.editExpenseInputError = document.getElementById('edit-expenses-input-error');

        this.saveButtonInputElement.addEventListener('click', this.updateExpenses.bind(this));
        this.cancelButtonInputElement.addEventListener('click', () => {
            this.openNewRoute('/expenses');
        });


        this.getExpenses(id).then();
    }

    async getExpenses(id) {
        const result = await HttpUtils.request('/categories/expense/' + id);

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response || (result.response && result.response.error)) {
            console.log(result.response.message);
            return alert('Возникла ошибка при запросе категории. Обратитесь в поддержку!');
        }

        this.expensesOriginalData = result.response;

        this.showExpenses(result.response);

    }

    showExpenses(expenses) {
        this.editExpenseInputElement.value = this.expensesOriginalData.title;

    }

    validateForm() {
        let isValid = true;

        if (this.editExpenseInputElement.value || this.editExpenseInputElement.value === 0) {
            this.editExpenseInputElement.classList.add('is-invalid');
            this.editExpenseInputError.style.display = 'flex';

        } else {
            this.editExpenseInputElement.classList.remove('is-invalid');
            this.editExpenseInputError.style.display = 'none';
            isValid = false;

        }

        return isValid;
    }


    async updateExpenses(event) {
        event.preventDefault();

        if (this.validateForm()) {
            const changedData = {};
            if (this.editExpenseInputElement.value !== this.expensesOriginalData.title) {
                changedData.title = this.editExpenseInputElement.value;
            }

            // console.log(changedData)
            if (Object.keys(changedData).length > 0) {
                const result = await HttpUtils.request('/categories/expense/' + this.expensesOriginalData.id, 'PUT', true, changedData);

                if (result.redirect) {
                    return this.openNewRoute(result.redirect);
                }

                if (result.error || !result.response || (result.response && result.response.error)) {
                    console.log(result.response.message);
                    return alert('Возникла ошибка при редактровании данных категории доходов. Обратитесь в поддержку!');
                }

                return this.openNewRoute('/expenses');


            }
        }
    }


}