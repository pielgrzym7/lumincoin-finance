import {HttpUtils} from "../../utils/http-utils";
import {CategoryResponseType} from "../../types/category-response.type";
import {ResultResponseType} from "../../types/result-response.type";

export class EditExpenses {
    public openNewRoute: (route: string) => void;
    private editExpenseInputElement: HTMLInputElement | null = <HTMLInputElement>document.getElementById('edit-expenses-input');
    private saveButtonInputElement: HTMLElement | null = <HTMLElement>document.getElementById('save-button');
    private cancelButtonInputElement: HTMLElement | null = <HTMLElement>document.getElementById('cancel-button');
    private editExpenseInputError: HTMLElement | null = <HTMLElement>document.getElementById('edit-expenses-input-error');
    private expensesOriginalData: CategoryResponseType | null = null;

    constructor(openNewRoute: (route: string) => void) {

        console.log('edit-expenses')
        this.openNewRoute = openNewRoute;
        const urlParams: URLSearchParams = new URLSearchParams(window.location.search);
        const id: string | null = urlParams.get('id');

        if (!id) {
            this.openNewRoute('/');
            return;
        }

        if (this.saveButtonInputElement) {
            this.saveButtonInputElement.addEventListener('click', this.updateExpenses.bind(this));
        }
        if (this.cancelButtonInputElement) {
            this.cancelButtonInputElement.addEventListener('click', () => {
                this.openNewRoute('/expenses');
            });
        }


        this.getExpenses(id).then();
    }

    private async getExpenses(id: string): Promise<void> {
        const result: ResultResponseType<CategoryResponseType> | null = await HttpUtils.request('/categories/expense/' + id);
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
        this.expensesOriginalData = result.response;
        this.showExpenses(result.response);

    }

    private showExpenses(expenses: CategoryResponseType): void {
        if (this.editExpenseInputElement && this.expensesOriginalData) {
            this.editExpenseInputElement.value = this.expensesOriginalData.title;
        }

    }

    validateForm(): boolean {
        let isValid: boolean = true;

        if (this.editExpenseInputElement !== null && this.editExpenseInputError !== null) {

            const inputValue: string = this.editExpenseInputElement.value;
            if (!inputValue.trim()) {
                this.editExpenseInputElement.classList.remove('is-invalid');
                this.editExpenseInputError.style.display = 'none';
                isValid = false;
            } else {
                this.editExpenseInputElement.classList.add('is-invalid');
                this.editExpenseInputError.style.display = 'flex';
            }
        } else {
            isValid = false;
        }

        return isValid;
    }


    private async updateExpenses(event: MouseEvent): Promise<void> {
        event.preventDefault();

        if (this.validateForm()) {
            if (this.editExpenseInputElement === null || this.expensesOriginalData === null) {
                return;
            }
            const changedData: { title?: string } = {};

            if (this.editExpenseInputElement.value !== this.expensesOriginalData.title) {
                changedData.title = this.editExpenseInputElement.value;
            }
            if (Object.keys(changedData).length > 0) {
                const url: string = '/categories/expense/' + String(this.expensesOriginalData.id);
                const result: ResultResponseType<CategoryResponseType> | null =
                    await HttpUtils.request(url, 'PUT', true, changedData);

                if (result === null) {
                    return alert('Возникла ошибка при редактировании данных категории расходов. Обратитесь в поддержку!');
                }

                if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
                    this.openNewRoute(result.redirect);
                    return;
                }

                if (result.error || result.response === null || result.response === undefined) {
                    return alert('Возникла ошибка при редактировании данных категории расходов. Обратитесь в поддержку!');
                }

                this.openNewRoute('/expenses');
            }
        }
    }
}

