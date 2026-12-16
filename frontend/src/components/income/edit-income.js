import {HttpUtils} from "../../utils/http-utils";


export class EditIncome {
    constructor(openNewRoute) {

        console.log('edit-income')
        this.openNewRoute = openNewRoute;

        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');
        if (!id) {
            return this.openNewRoute('/');
        }

        this.editIncomeInputElement = document.getElementById('edit-income-input');
        this.saveButtonInputElement = document.getElementById('save-button');
        this.cancelButtonInputElement = document.getElementById('cancel-button');
        this.editIncomeInputError = document.getElementById('edit-income-input-error');

        this.saveButtonInputElement.addEventListener('click', this.updateIncome.bind(this));
        this.cancelButtonInputElement.addEventListener('click', () => {
            this.openNewRoute('/income');
        });


        this.getIncome(id).then();
    }

    async getIncome(id) {
        const result = await HttpUtils.request('/categories/income/' + id);

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response || (result.response && result.response.error)) {
            console.log(result.response.message);
            return alert('Возникла ошибка при запросе категории . Обратитесь в поддержку!');
        }

        this.incomeOriginalData = result.response;

        this.showIncome(result.response);

    }

    showIncome(income) {
        this.editIncomeInputElement.value = this.incomeOriginalData.title;

    }

    validateForm() {
        let isValid = true;

        if (this.editIncomeInputElement.value || this.editIncomeInputElement.value === 0) {
            this.editIncomeInputElement.classList.add('is-invalid');
            this.editIncomeInputError.style.display = 'flex';


        } else {
            this.editIncomeInputElement.classList.remove('is-invalid');
            this.editIncomeInputError.style.display = 'none';
            isValid = false;

        }

        return isValid;
    }


    async updateIncome(event) {
        event.preventDefault();

        if (this.validateForm()) {
            const changedData = {};
            if (this.editIncomeInputElement.value !== this.incomeOriginalData.title) {
                changedData.title = this.editIncomeInputElement.value;
            }

            // console.log(changedData)
            if (Object.keys(changedData).length > 0) {
                const result = await HttpUtils.request('/categories/income/' + this.incomeOriginalData.id, 'PUT', true, changedData);

                if (result.redirect) {
                    return this.openNewRoute(result.redirect);
                }

                if (result.error || !result.response || (result.response && result.response.error)) {
                    console.log(result.response.message);
                    return alert('Возникла ошибка при редактровании данных категории доходов. Обратитесь в поддержку!');
                }

                return this.openNewRoute('/income');


            }
        }
    }

}


