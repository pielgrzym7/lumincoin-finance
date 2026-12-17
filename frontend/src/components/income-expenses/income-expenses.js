import {HttpUtils} from "../../utils/http-utils";
import {CommonUtils} from "../../utils/common-utils";

export class IncomeExpenses {
    constructor(openNewRoute) {

        console.log('income-expenses')
        this.openNewRoute = openNewRoute;

        this.filterButtonsElement = document.querySelectorAll('.income-expenses-tabs .nav-link');
        this.operationsElement = document.getElementById('tbody-filter-table');
        this.startDateInputElement = document.getElementById('dateFrom');
        this.endDateInputElement = document.getElementById('dateTo');
        this.intervalErrorElement = document.getElementById('tabs-interval-error');
        this.modalContainer = document.getElementById('staticBackdrop');
        this.confirmDeleteButton = document.getElementById('delete-button');
        this.balance = document.getElementById('dashboard-balance-p');
        this.getOperationsDay().then();

        // для фильтрации по выбору дат в календаре
        [this.startDateInputElement, this.endDateInputElement].forEach(el => {
            el.addEventListener('change', () => this.handleIntervalChange());
            // поиск по внутри инпута
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') this.handleIntervalChange();
            });
        });

        this.filterButtonsElement.forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleFilterButtonClick(e);
            });
        });

        //иконки: удалить/редактировать
        this.operationsElement.addEventListener('click', (e) => {
            const editIcon = e.target.closest('.table-icon-edit');
            if (editIcon) {
                const id = editIcon.dataset.id;
                this.openNewRoute('/income-expenses/edit-income-expenses?id=' + id);
                return;
            }

            const deleteIcon = e.target.closest('.table-icon-delete');
            if (deleteIcon) {
                const id = deleteIcon.dataset.id;
                this.openDeleteModal(id);
            }
        });
        this.createIncomeButton = document.getElementById('create-income');
        if (this.createIncomeButton) {
            this.createIncomeButton.addEventListener('click', () => {
                this.openNewRoute('/income-expenses/create-income-expenses?type=income');

            });
        }
        this.createExpenseButton = document.getElementById('create-expense');
        if (this.createExpenseButton) {
            this.createExpenseButton.addEventListener('click', () => {
                this.openNewRoute('/income-expenses/create-income-expenses?type=expense');

            });
        }
    }

    //1. ФИЛЬТР
    //переключение фильтра
    handleFilterButtonClick(e) {
        this.filterButtonsElement.forEach(button => {
            button.classList.remove('active');
            button.style.background = '#ffffff';
            button.style.border = '1px solid #6c757d';
            button.style.color = '#6c757d';

            if (this.intervalErrorElement) {
                this.intervalErrorElement.style.display = 'none';
            }
        });
        e.currentTarget.classList.add('active');
        e.currentTarget.style.background = '#6c757d';
        e.currentTarget.style.color = '#ffffff';

        this.clearOperations(); //очищение данных таблицы послп нажатия на др кнопку фильтра

        //по data-bs-target фильтра (#today, #week и тд) определяется, какой фильтр выбран, и вызывается нужная функция
        const filterType = e.currentTarget.dataset.bsTarget.replace('#', '');
        switch (filterType) {
            case 'today':
                this.getOperationsDay().then();
                break;
            case 'week':
                this.getOperationsWeek().then();
                break;
            case 'month':
                this.getOperationsMonth().then();
                break;
            case 'year':
                this.getOperationsYear().then();
                break;
            case 'all':
                this.getOperationsAll().then();
                break;
            case 'interval':
                this.getOperationsByInterval().then();
                break;
            default:
                break;
        }
    }

    // ф-ция очищения стр после нажатия на следующую кнопку фильтра
    clearOperations() {
        this.operationsElement.innerHTML = '';
    }

    async getOperationsDay() {
        const result = await HttpUtils.request('/operations?period=day')
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Операций на этот день!');
        }
        let operations = result.response;
        this.showRecords(operations);
    }

    async getOperationsWeek() {
        const result = await HttpUtils.request('/operations?period=week')
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Операций на эту неделю!');
        }
        let operations = result.response;
        this.showRecords(operations);
    }

    async getOperationsMonth() {
        const result = await HttpUtils.request('/operations?period=month')
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Операций на этот месяц!');
        }
        let operations = result.response;
        this.showRecords(operations);
    }

    async getOperationsYear() {
        const result = await HttpUtils.request('/operations?period=year')
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Операций на этот год!');
        }
        let operations = result.response;
        this.showRecords(operations);
    }

    async getOperationsAll() {
        const result = await HttpUtils.request('/operations?period=all')
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Операций за весь период!');
        }
        let operations = result.response;
        this.showRecords(operations);
    }

    async getOperationsByInterval() {
        if (!this.startDateInputElement.value || !this.endDateInputElement.value) {
            this.intervalErrorElement.style.display = 'flex';
            return;
        } else {
            this.intervalErrorElement.style.display = 'none';
        }

        const result = await HttpUtils.request(`/operations?period=interval&dateFrom=${this.startDateInputElement.value}&dateTo=${this.endDateInputElement.value}`);
        if (result.redirect) {
            return this.openNewRoute(result.redirect)
        }
        if (result.error || !result.response || (result.response && result.response.error)) {
            return alert('Возникла ошибка при запросе Операций!');
        }
        let operations = result.response;
        this.showRecords(operations);
    }


    //2. ТАБЛИЦА
    showRecords(operations) {
        operations.forEach((operation, index) => {
            const trElement = document.createElement('tr');

            trElement.insertCell().innerText = index + 1;

            trElement.insertCell().innerHTML = CommonUtils.operationsType(operation.type);

            trElement.insertCell().innerText = operation.category ? operation.category : 'Без категории';

            trElement.insertCell().innerText = operation.amount + ' $ ';

            trElement.insertCell().innerText = operation.date
                ? (new Date(operation.date)).toLocaleDateString('ru-RU', {
                    day: '2-digit', month: '2-digit', year: 'numeric'
                })
                : '';

            trElement.insertCell().innerText = operation.comment || ' ';

            trElement.insertCell().innerHTML =
                '<div class="d-flex table-icons" style="gap: 11px">' +
                '<i class="fa-solid fa-trash table-icon-delete" data-id="' + operation.id + '" style="cursor:pointer"></i>' +
                '<i class="fa-solid fa-edit table-icon-edit" data-id="' + operation.id + '" style="cursor:pointer"></i>' +
                '</div>';

            this.operationsElement.appendChild(trElement);
        });

    }


    openDeleteModal(id) {
        const modal = new bootstrap.Modal(this.modalContainer);
        modal.show();

        this.confirmDeleteButton.onclick = async () => {
            const result = await HttpUtils.request('/operations/' + id, 'DELETE')
            if (result.redirect) {
                return this.openNewRoute(result.redirect)
            }
            if (result.error || !result.response || (result.response && result.response.error)) {
                return alert('Возникла ошибка при удалении Операций!');
            }

            modal.hide();
            // перезагрузка активного фильтра
            const activeBtn = document.querySelector('.income-expenses-tabs .nav-link.active');
            if (activeBtn) {
                activeBtn.click();
            }
            this.getBalance().then();
        };

    }


    handleIntervalChange() {
        if (this.startDateInputElement.value && this.endDateInputElement.value) {
            this.intervalErrorElement.style.display = 'none';

            //  активация вкладки интервал
            const intervalTab = document.querySelector('.income-expenses-tabs .nav-link[data-bs-target="#interval"]');
            if (intervalTab) {
                this.filterButtonsElement.forEach(button => {
                    button.classList.remove('active');
                    button.style.background = '#ffffff';
                    button.style.border = '1px solid #6c757d';
                    button.style.color = '#6c757d';
                });
                intervalTab.classList.add('active');
                intervalTab.style.background = '#6c757d';
                intervalTab.style.color = '#ffffff';
            }

            this.clearOperations();
            this.getOperationsByInterval().then();
        } else {
            this.intervalErrorElement.style.display = 'flex';
        }
    }
    async getBalance() {
        const resultBalance = await HttpUtils.request('/balance');
        console.log(resultBalance);
        if (resultBalance.error || !resultBalance.response) {
            this.balance.innerText = 'Неизвестно';

            alert('Ошибка при получении баланса. Обратитесь в поддержку!')
            return;
        }
        if (resultBalance) {
            this.balance.innerText = resultBalance.response.balance + ' $ ';
        }
    }

}
