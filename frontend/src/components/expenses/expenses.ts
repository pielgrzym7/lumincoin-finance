import {HttpUtils} from "../../utils/http-utils";
import {ResultResponseType} from "../../types/result-response.type";
import {CategoryResponseType} from "../../types/category-response.type";
import {DefaultResponseType} from "../../types/default-response.type";
// import bootstrap from "bootstrap";
declare const bootstrap: any;

export class Expenses {
    public openNewRoute: (route: string) => void;
    private expenseBlocksElement: HTMLElement | null = document.getElementById('expenses-blocks');

    constructor(openNewRoute: (route: string) => void) {

        console.log('expenses')
        this.openNewRoute = openNewRoute;
        this.getAllExpenses().then();
    }


    private async getAllExpenses(): Promise<void> {
        const result: ResultResponseType<CategoryResponseType[]> | null =
            await HttpUtils.request('/categories/expense');
        if (result === null) {
            return alert('Возникла ошибка при запросе Категории Расходов!');
        }
        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
            this.openNewRoute(result.redirect);
            return;
        }
        if (result.error || result.response === null || result.response === undefined) {
            return alert('Возникла ошибка при запросе Категории Расходов!');
        }
        this.showRecords(result.response);
    }


    showRecords(expenses: CategoryResponseType[]): void {
        console.log(expenses)

        const modalContainer: HTMLElement | null = document.getElementById('staticBackdrop');
        const confirmDeleteButton: HTMLElement | null = document.getElementById('delete-button');
        const cancelDeleteButton: HTMLElement | null = document.getElementById('cancel-delete-button');
        let urlForDeleteButton: string = '';
        let deleteId: number | null = null;

        if (!this.expenseBlocksElement) {
            return;
        }
        this.expenseBlocksElement.innerHTML = ''; //очищать блоки, иначе они будут двоиться

        //блоки маленькие
        expenses.forEach((expense: CategoryResponseType) => {

            const expenseBlockElement: HTMLDivElement = document.createElement('div');
            expenseBlockElement.className = 'expenses-block';

            const expenseTitleElement: HTMLDivElement = document.createElement('div');
            expenseTitleElement.className = 'expenses-block-title lh-1';
            expenseTitleElement.innerText = expense.title;

            //блоки для кнопок
            const buttonsBlockElement: HTMLDivElement = document.createElement('div');
            buttonsBlockElement.className = 'expenses-block-buttons';

            //кнопка1
            const buttonEditElement: HTMLButtonElement = document.createElement('button');
            buttonEditElement.className = 'border-0 lh-1 btn btn-primary fw-medium edit-button ';
            buttonEditElement.style.marginRight = '10px';
            buttonEditElement.textContent = 'Редактировать';
            if (buttonEditElement) {
                buttonEditElement.addEventListener('click', () => {
                    this.openNewRoute('/expenses/edit-expenses?id=' + String(expense.id));
                });
            }


            //кнопка2
            const buttonDeleteElement: HTMLButtonElement = document.createElement('button');
            buttonDeleteElement.className = 'border-0 lh-1 btn btn-danger fw-medium delete-button';
            buttonDeleteElement.textContent = 'Удалить';
            buttonDeleteElement.setAttribute('data-bs-toggle', 'modal');
            buttonDeleteElement.setAttribute('data-bs-target', '#staticBackdrop');
            if (buttonDeleteElement) {
                buttonDeleteElement.addEventListener('click', () => {
                    deleteId = expense.id;
                });
            }

            expenseBlockElement.appendChild(expenseTitleElement);
            buttonsBlockElement.appendChild(buttonEditElement);
            buttonsBlockElement.appendChild(buttonDeleteElement);
            expenseBlockElement.appendChild(buttonsBlockElement);
            if (this.expenseBlocksElement) {
                this.expenseBlocksElement.appendChild(expenseBlockElement);
            }

            //кнопка удалить + модалка
            buttonDeleteElement.addEventListener('click', (event: MouseEvent) => {
                event.preventDefault();

                urlForDeleteButton = '/income/delete-expenses?id=' + String(expense.id);
                if (confirmDeleteButton !== null) {
                    (confirmDeleteButton as HTMLAnchorElement).href = urlForDeleteButton;
                }

                if (modalContainer !== null) {
                    modalContainer.style.display = 'block';
                }
                if (confirmDeleteButton) {

                    confirmDeleteButton.onclick = async (e: MouseEvent) => {
                        e.preventDefault();
                        if (!deleteId) return;


                        const result: ResultResponseType<DefaultResponseType> | null =
                            await HttpUtils.request('/categories/expense/' + String(deleteId), 'DELETE');

                        if (result === null) {
                            return alert('Ошибка при удалении категории!');
                        }

                        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
                            this.openNewRoute(result.redirect);
                            return;
                        }
                        if (result.error || result.response === null || result.response === undefined) {
                            return alert('Ошибка при удалении категории!');
                        }
                        if (modalContainer !== null) {
                            bootstrap.Modal.getInstance(modalContainer)?.hide();
                        }

                        deleteId = null;
                        await this.getAllExpenses();
                    }
                }
                if (cancelDeleteButton !== null) {
                    cancelDeleteButton.addEventListener('click', (event: MouseEvent) => {
                        event.preventDefault();
                        if (modalContainer !== null) {
                            modalContainer.style.display = 'none';
                        }
                    });
                }

            });
        });
        // блок для создания нового дохода
        const expenseNewBlockElement: HTMLDivElement = document.createElement('div');
        expenseNewBlockElement.className = 'expenses-block d-flex ';

        const expenseNewBlockButtonElement: HTMLDivElement = document.createElement('div');
        expenseNewBlockButtonElement.className = 'expenses-block-buttons align-content-center m-auto';

        const newBlockElement: HTMLButtonElement = document.createElement('button');
        newBlockElement.className = 'border-0';
        newBlockElement.style.background = 'none';
        newBlockElement.style.color = '#CED4DA';
        newBlockElement.innerHTML = '<i class="fa-solid fa-plus"></i>';

        expenseNewBlockButtonElement.appendChild(newBlockElement);
        expenseNewBlockElement.appendChild(expenseNewBlockButtonElement);
        this.expenseBlocksElement.appendChild(expenseNewBlockElement);
        if (expenseNewBlockElement) {
            expenseNewBlockElement.addEventListener('click', () => {
                this.openNewRoute('/expenses/create-expenses');
            });
        }

    }

}





