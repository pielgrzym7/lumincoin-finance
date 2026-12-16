import {HttpUtils} from "../../utils/http-utils";

export class Expenses {
    constructor(openNewRoute) {

        console.log('expenses')
        this.openNewRoute = openNewRoute;
        this.expenseBlocksElement = document.getElementById('expenses-blocks');
        this.getAllExpenses().then();
    }


    async getAllExpenses() {
        const result = await HttpUtils.request('/categories/expense')
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        // const result = await response.json();
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Категории Расходов!');
        }
        this.showRecords(result.response);
    }


    showRecords(expenses) {
        console.log(expenses)


        const modalContainer = document.getElementById('staticBackdrop');
        const confirmDeleteButton = document.getElementById('delete-button');
        const cancelDeleteButton = document.getElementById('cancel-delete-button');
        let UrlForDeleteButton = ''; // храним урл для удаления
        let deleteId = null; // храним ид текущей категории

        this.expenseBlocksElement.innerHTML = ''; //очищать блоки, иначе они будут двоиться

        //блоки маленькие
        expenses.forEach(expense => {

            const expenseBlockElement = document.createElement('div');
            expenseBlockElement.className = 'expenses-block';

            const expenseTitleElement = document.createElement('div');
            expenseTitleElement.className = 'expenses-block-title lh-1';
            expenseTitleElement.innerText = expense.title;

            //блоки для кнопок
            const buttonsBlockElement = document.createElement('div');
            buttonsBlockElement.className = 'expenses-block-buttons';

            //кнопка1
            const buttonEditElement = document.createElement('button');
            buttonEditElement.className = 'border-0 lh-1 btn btn-primary fw-medium edit-button ';
            buttonEditElement.style.marginRight = '10px';
            buttonEditElement.textContent = 'Редактировать';
            if (buttonEditElement) {
                buttonEditElement.addEventListener('click', () => {
                    this.openNewRoute('/expenses/edit-expenses' + `?id=${expense.id}`);
                });
            }


            //кнопка2
            const buttonDeleteElement = document.createElement('button');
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
            this.expenseBlocksElement.appendChild(expenseBlockElement);


            //кнопка удалить + модалка
            buttonDeleteElement.addEventListener('click', (event) => {
                event.preventDefault();
                UrlForDeleteButton = '/expenses/delete-expenses?id=' + expense.id;
                confirmDeleteButton.href = UrlForDeleteButton;
                modalContainer.style.display = 'block';
                confirmDeleteButton.onclick = async (e) => {
                    e.preventDefault();
                    if (!deleteId) {
                        return;
                    }

                    const result = await HttpUtils.request(`/categories/expense/${deleteId}`, 'DELETE');
                    if (result.redirect) {
                        return this.openNewRoute(result.redirect);
                    }
                    if (result.error || !result.response || (result.response && result.response.error)) {
                        return alert('Ошибка при удалении категориии');
                    }


                    bootstrap.Modal.getInstance(modalContainer)?.hide();
                    deleteId = null;
                    await this.getAllExpenses();
                };

                // закрыть модалку
                if (cancelDeleteButton) {
                    cancelDeleteButton.addEventListener('click', (event) => {
                        event.preventDefault();
                        modalContainer.style.display = 'none';
                    });
                }

            });
        });
        // блок для создания нового дохода
        const expenseNewBlockElement = document.createElement('div');
        expenseNewBlockElement.className = 'expenses-block d-flex ';

        const expenseNewBlockButtonElement = document.createElement('div');
        expenseNewBlockButtonElement.className = 'expenses-block-buttons align-content-center m-auto';

        const newBlockElement = document.createElement('button');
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



