import {HttpUtils} from "../../utils/http-utils";

export class Income {
    constructor(openNewRoute) {
        console.log('income')
        this.openNewRoute = openNewRoute;
        this.incomeBlocksElement = document.getElementById('income-blocks');
        this.getAllIncomes().then();

    }

    async getAllIncomes() {
        const result = await HttpUtils.request('/categories/income')
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        // const result = await response.json();
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Категории Доходов!');
        }
        this.showRecords(result.response);
    }


    showRecords(incomes) {
        console.log(incomes)


        const modalContainer = document.getElementById('staticBackdrop');
        const confirmDeleteButton = document.getElementById('delete-button');
        const cancelDeleteButton = document.getElementById('cancel-delete-button');
        let UrlForDeleteButton = ''; // храним урл для удаления
        let deleteId = null; // храним ид текущей категории

        this.incomeBlocksElement.innerHTML = ''; //Очмщать блоки, иначе они будут двоиться
        //блоки маленькие
        incomes.forEach(income => {
            const incomeBlockElement = document.createElement('div');
            incomeBlockElement.className = 'income-block';

            const incomeTitleElement = document.createElement('div');
            incomeTitleElement.className = 'income-block-title lh-1';
            incomeTitleElement.innerText = income.title;

            //блоки для кнопок
            const buttonsBlockElement = document.createElement('div');
            buttonsBlockElement.className = 'income-block-buttons';

            //кнопка1
            const buttonEditElement = document.createElement('button');
            buttonEditElement.className = 'border-0 lh-1 btn btn-primary fw-medium edit-button ';
            buttonEditElement.style.marginRight = '10px';
            buttonEditElement.textContent = 'Редактировать';
            if (buttonEditElement) {
                buttonEditElement.addEventListener('click', () => {
                    this.openNewRoute('/income/edit-income' + `?id=${income.id}`);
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
                    deleteId = income.id;
                });
            }


            incomeBlockElement.appendChild(incomeTitleElement);
            buttonsBlockElement.appendChild(buttonEditElement);
            buttonsBlockElement.appendChild(buttonDeleteElement);
            incomeBlockElement.appendChild(buttonsBlockElement);
            this.incomeBlocksElement.appendChild(incomeBlockElement);


            //кнопка удалить + модалка
            buttonDeleteElement.addEventListener('click', (event) => {
                event.preventDefault();
                UrlForDeleteButton = '/income/delete-income?id=' + income.id;
                confirmDeleteButton.href = UrlForDeleteButton;
                modalContainer.style.display = 'block';
                confirmDeleteButton.onclick = async (e) => {
                    e.preventDefault();
                    if (!deleteId) return;

                    const result = await HttpUtils.request(`/categories/income/${deleteId}`, 'DELETE');
                    if (result.redirect) {
                        return this.openNewRoute(result.redirect);
                    }

                    if (result.error || !result.response || (result.response && result.response.error)) {
                        return alert('Ошибка при удалении категории!');
                    }

                    bootstrap.Modal.getInstance(modalContainer)?.hide();
                    deleteId = null;
                    await this.getAllIncomes();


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
        const incomeNewBlockElement = document.createElement('div');
        incomeNewBlockElement.className = 'income-block d-flex ';

        const incomeNewBlockButtonElement = document.createElement('div');
        incomeNewBlockButtonElement.className = 'income-block-buttons align-content-center m-auto ';

        const newBlockElement = document.createElement('button');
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


