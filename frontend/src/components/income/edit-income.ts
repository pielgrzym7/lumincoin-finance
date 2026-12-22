import {HttpUtils} from "../../utils/http-utils";
import {CategoryResponseType} from "../../types/category-response.type";
import {ResultResponseType} from "../../types/result-response.type";


export class EditIncome {
    public openNewRoute: (route: string) => void;
    private editIncomeInputElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('edit-income-input');
    private saveButtonInputElement: HTMLElement | null = <HTMLElement>document.getElementById('save-button');
    private cancelButtonInputElement: HTMLElement | null = <HTMLElement>document.getElementById('cancel-button');
    private editIncomeInputError: HTMLElement | null = <HTMLElement>document.getElementById('edit-income-input-error');
    private incomeOriginalData: CategoryResponseType | null = null;

    constructor(openNewRoute: (route: string) => void) {

        console.log('edit-income')
        this.openNewRoute = openNewRoute;

        const urlParams: URLSearchParams = new URLSearchParams(window.location.search);
        const id: string | null = urlParams.get('id');

        if (!id) {
            this.openNewRoute('/');
            return;
        }
        if (this.saveButtonInputElement) {
            this.saveButtonInputElement.addEventListener('click', this.updateIncome.bind(this));
        }
        if (this.cancelButtonInputElement) {
            this.cancelButtonInputElement.addEventListener('click', () => {
                this.openNewRoute('/income');
            });
        }

        this.getIncome(id).then();
    }

    private async getIncome(id: string): Promise<void> {
        const result: ResultResponseType<CategoryResponseType> | null = await HttpUtils.request('/categories/income/' + id);

        if (result === null) {
            return alert('Возникла ошибка при запросе категории. Обратитесь в поддержку!');
        }
        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
            this.openNewRoute(result.redirect);
            return;
        }

        if (result.error || result.response === null || result.response === undefined) {
            return alert('Возникла ошибка при запросе категории. Обратитесь в поддержку!');
        }
        this.incomeOriginalData = result.response;

        this.showIncome(result.response);
    }

    private showIncome(income: CategoryResponseType): void {
        if (this.editIncomeInputElement && this.incomeOriginalData) {
            this.editIncomeInputElement.value = this.incomeOriginalData.title;
        }

    }

    validateForm(): boolean {
        let isValid: boolean = true;
        if (this.editIncomeInputElement !== null && this.editIncomeInputError !== null) {

            const inputValue: string = this.editIncomeInputElement.value;
            if (!inputValue.trim()) {
                this.editIncomeInputElement.classList.remove('is-invalid');
                this.editIncomeInputError.style.display = 'none';
                isValid = false;
            } else {
                this.editIncomeInputElement.classList.add('is-invalid');
                this.editIncomeInputError.style.display = 'flex';
            }
        } else {
            isValid = false;
        }
        return isValid;
    }


    async updateIncome(event: MouseEvent): Promise<void> {
        event.preventDefault();


        if (this.validateForm()) {
            if (this.editIncomeInputElement === null || this.incomeOriginalData === null) {
                return;
            }
            const changedData: { title?: string } = {};

            if (this.editIncomeInputElement.value !== this.incomeOriginalData.title) {
                changedData.title = this.editIncomeInputElement.value;
            }
            if (Object.keys(changedData).length > 0) {
                const url: string = '/categories/income/' + String(this.incomeOriginalData.id);
                const result: ResultResponseType<CategoryResponseType> | null =
                    await HttpUtils.request(url, 'PUT', true, changedData);

                if (result === null) {
                    return alert('Возникла ошибка при редактировании данных категории доходов. Обратитесь в поддержку!');
                }

                if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
                    this.openNewRoute(result.redirect);
                    return;
                }

                if (result.error || result.response === null || result.response === undefined) {
                    return alert('Возникла ошибка при редактировании данных категории доходов. Обратитесь в поддержку!');
                }

                return this.openNewRoute('/income');
            }
        }
    }

}




