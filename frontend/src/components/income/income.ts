import {HttpUtils} from "../../utils/http-utils";
import {ResultResponseType} from "../../types/result-response.type";
import {CategoryResponseType} from "../../types/category-response.type";
import {DefaultResponseType} from "../../types/default-response.type";
// import bootstrap from "bootstrap";
declare const bootstrap: any;

export class Income {
    public openNewRoute: (route: string) => void;
    private incomeBlocksElement: HTMLElement | null = document.getElementById('income-blocks');

    constructor(openNewRoute: (route: string) => void) {
        console.log('income')
        this.openNewRoute = openNewRoute;
        this.getAllIncomes().then();

    }

    private async getAllIncomes(): Promise<void> {
        const result: ResultResponseType<CategoryResponseType[]> | null =
            await HttpUtils.request('/categories/income');
        if (result === null) {
            return alert('Возникла ошибка при запросе Категории Доходов!');
        }
        if (result.redirect !== undefined && result.redirect !== null && result.redirect !== '') {
            this.openNewRoute(result.redirect);
            return;
        }
        if (result.error || result.response === null || result.response === undefined) {
            return alert('Возникла ошибка при запросе Категории Доходов!');
        }
        this.showRecords(result.response);
    }


    private showRecords(incomes: CategoryResponseType[]): void {
        console.log(incomes)

        const modalContainer: HTMLElement | null = document.getElementById('staticBackdrop');
        const confirmDeleteButton: HTMLElement | null = document.getElementById('delete-button');
        const cancelDeleteButton: HTMLElement | null = document.getElementById('cancel-delete-button');
        let urlForDeleteButton: string = '';
        let deleteId: number | null = null;
        if (!this.incomeBlocksElement) {
            return;
        }

        this.incomeBlocksElement.innerHTML = ''; //Очмщать блоки, иначе они будут двоиться
        //блоки маленькие
        incomes.forEach((income: CategoryResponseType) => {
            const incomeBlockElement: HTMLDivElement = document.createElement('div');
            incomeBlockElement.className = 'income-block';

            const incomeTitleElement: HTMLDivElement = document.createElement('div');
            incomeTitleElement.className = 'income-block-title lh-1';
            incomeTitleElement.innerText = income.title;

            //блоки для кнопок
            const buttonsBlockElement: HTMLDivElement = document.createElement('div');
            buttonsBlockElement.className = 'income-block-buttons';

            //кнопка1
            const buttonEditElement: HTMLButtonElement = document.createElement('button');
            buttonEditElement.className = 'border-0 lh-1 btn btn-primary fw-medium edit-button ';
            buttonEditElement.style.marginRight = '10px';
            buttonEditElement.textContent = 'Редактировать';
            if (buttonEditElement) {
                buttonEditElement.addEventListener('click', () => {
                    this.openNewRoute('/income/edit-income?id=' + String(income.id));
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
                    deleteId = income.id;
                });
            }


            incomeBlockElement.appendChild(incomeTitleElement);
            buttonsBlockElement.appendChild(buttonEditElement);
            buttonsBlockElement.appendChild(buttonDeleteElement);
            incomeBlockElement.appendChild(buttonsBlockElement);
            if (this.incomeBlocksElement) {
                this.incomeBlocksElement.appendChild(incomeBlockElement);
            }


            //кнопка удалить + модалка
            buttonDeleteElement.addEventListener('click', (event: MouseEvent) => {
                event.preventDefault();
                urlForDeleteButton = '/income/delete-income?id=' + String(income.id);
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
                            await HttpUtils.request('/categories/income/' + String(deleteId), 'DELETE');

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
                        await this.getAllIncomes();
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
        const incomeNewBlockElement: HTMLDivElement = document.createElement('div');
        incomeNewBlockElement.className = 'income-block d-flex ';

        const incomeNewBlockButtonElement: HTMLDivElement = document.createElement('div');
        incomeNewBlockButtonElement.className = 'income-block-buttons align-content-center m-auto ';

        const newBlockElement: HTMLButtonElement = document.createElement('button');
        newBlockElement.className = 'border-0';
        newBlockElement.style.background = 'none';
        newBlockElement.style.color = '#CED4DA';
        newBlockElement.innerHTML = '<i class="fa-solid fa-plus"></i>';

        incomeNewBlockButtonElement.appendChild(newBlockElement);
        incomeNewBlockElement.appendChild(incomeNewBlockButtonElement);
        this.incomeBlocksElement.appendChild(incomeNewBlockElement);
        if (incomeNewBlockElement) {
            incomeNewBlockElement.addEventListener('click', () => {
                this.openNewRoute('/income/create-income');
            });
        }

    }

}




