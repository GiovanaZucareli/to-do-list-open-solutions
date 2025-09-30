sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageToast",
	"sap/m/MessageBox",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/core/Fragment"
], function (Controller, JSONModel, MessageToast, MessageBox, Filter, FilterOperator, Fragment) {
	"use strict";

    //SALVAR TAREFAS DO LOCALSTORAGE
	const STORAGE_KEY = "tasks"; 

    //PRIORIDADE DAS TAREFAS
	const PRIORITY = { 
		BAIXA: "Baixa",
		MEDIA: "Media",
		ALTA: "Alta",
		CRITICA: "Critica"
	};

    //STATUS DAS TAREFAS
	const STATUS = { 
		ALL: "All",
		PENDING: "Pending",
		COMPLETED: "Completed"
	};
	
    //LIMITE DE CARACTERES CAMPO DESCRICAO
	const MAX_LENGTH_DESCRIPTION = 200;

	return Controller.extend("teste.controller.View1", {
		onInit: function () {
			this._initializeModel();
			this._attachEnterKeyListener(); // REQUISITO DE ESCUTA PARA TECLA ENTER
			this._loadTasks(); // CARREGA TAREFAS SALVAS NO STORAGE
		},

        // CORES PADROES VISUAIS DO SAP
		formatter: {
			priorityState: function (sPriority) {
				const states = {
					[PRIORITY.BAIXA]: "Success",
					[PRIORITY.MEDIA]: "Warning",
					[PRIORITY.ALTA]: "Error",
					[PRIORITY.CRITICA]: "Error"
				};
				return states[sPriority] || "None";
			}
		},

        // ARMAZENA DADOS DA VIEW - JSON
		_initializeModel: function () {
			const oModel = new JSONModel({
				tasks: [],
				dataAtualizacao: this._formatDateTime(new Date()),
				currentDate: new Date(),
				kpiTiles: {
					overdue: { count: 0, diff: '-15%' }, 
					today: { count: 0, diff: '+0%' },
					tomorrow: { count: 0, diff: '-8%' }
				},
				kpis: { 
					totalTasks: 0,
					totalCount: 0, 
					pendingCount: 0,
					overdueCount: 0,
					completedCount: 0
				}
			});
			this.getView().setModel(oModel, "tasks");
		},

        // CRIA A TASK AO CLICAR NA TECLA ENTER - UX
		_attachEnterKeyListener: function () {
			const formFields = [
				this.byId("inputDescricao"),
				this.byId("selectPrioridade"),
				this.byId("inputDataEntrega")
			];

			formFields.forEach(field => {
				if (field) {
					field.onsapenter = () => this.onAdicionarTarefa();
				}
			});
		},

        // FORMATACAO DE HORAS - BR
		_formatDateTime: function (date) {
			const dateStr = date.toLocaleDateString("pt-BR", {
				day: '2-digit', 
				month: '2-digit', 
				year: 'numeric'
			});
			const timeStr = date.toLocaleTimeString("pt-BR", {
				hour: '2-digit', 
				minute: '2-digit'
			});
			return `${dateStr} às ${timeStr}`; //CONCAT
		},

        // CARREGAMENTO DAS TAREFAS SALVAS NO NAVEGADOR - MESMO QUE FECHADA
		_loadTasks: function () {
			try {
				const storedTasks = localStorage.getItem(STORAGE_KEY); //ARMAZENAMENTO LOCAL DO NAVEGADOR
				const tasks = storedTasks ? JSON.parse(storedTasks) : []; // CASO NAO HAJA TAREFAS, RETORNA ARRAY VAZIO
				
				const tasksWithMetadata = tasks.map(task => ({
					...task,
					overdue: this._isOverdue(task), //STATUS DA TAREFA
					deliveryText: this._getDeliveryText(task.deliveryDate)
				}));
				
				this.getView().getModel("tasks").setProperty("/tasks", tasksWithMetadata); // VIEW RETORNA STATUS, CORES E DATAS DAS TASKS
				this._updateKPIs(); //RECALCULA KPIs
			} catch (error) {
				this._showError("Erro ao carregar tarefas do armazenamento.", error);
			}
		},

        // SALVA AS TAKS NO ARMAZENAMENTO LOCAL
		_saveTasks: function () {
			try {
				const tasks = this.getView().getModel("tasks").getProperty("/tasks"); //ACESSA JSON Tasks
				localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); //PEGA ARRAY ATUAL DE TASKS
			} catch (error) {
				this._showError("Erro ao salvar tarefas.", error);
			}
		},

        // VERIFICAÇÃO SE TAREFA ESTA ATRASADA
		_isOverdue: function (task) {
			if (!task.deliveryDate || task.completed) { 
				return false;
			}
			
			const deliveryDate = this._parseDate(task.deliveryDate);
			const today = this._getTodayDate(); 
			
			return deliveryDate < today; //COMPARAÇÃO DE ATRASO
		},

        // CONVERSAO DE STRING PARA DATA DD/MM/YYYY
		_parseDate: function (dateStr) {
			const [day, month, year] = dateStr.split('/');
			const date = new Date(year, month - 1, day);
			date.setHours(0, 0, 0, 0);
			return date;
		},

        // RETORNA DATA ATUAL PARA COMPARACAO DE TASKS
		_getTodayDate: function () {
			const today = new Date();
			today.setHours(0, 0, 0, 0);
			return today;
		},

        // DATA DE ENTREGA EM TEXTO AMIGÁVEL
		_getDeliveryText: function (deliveryDate) {
			const delivery = this._parseDate(deliveryDate);
			const today = this._getTodayDate();
			const tomorrow = new Date(today);
			tomorrow.setDate(today.getDate() + 1);
			
            // COMPARACOES DE DATA
			if (delivery.getTime() === today.getTime()) {
				return "Hoje";
			} else if (delivery.getTime() === tomorrow.getTime()) {
				return "Amanhã";
			} else if (delivery < today) {
				return "Atrasada";
			} else {
				const diffDays = Math.ceil((delivery - today) / (1000 * 60 * 60 * 24));
				return `Em ${diffDays} dias`;
			}
		},

        // NOTIFICACOES - ERRO E SUCESSO
		_showError: function (message, error) {
			MessageBox.error(message);
			console.error(message, error);
		},

		_showSuccess: function (message) {
			MessageToast.show(message);
		},


        // VALIDAÇÃO DA DATA SELECIONADA
		onDataChange: function (oEvent) {
			const datePicker = oEvent.getSource();
			const selectedDate = datePicker.getDateValue(); //RETORNA A DATA SELECIONA
			
			if (!selectedDate) {
				datePicker.setValueState("Error");
				datePicker.setValueStateText("A data de entrega é obrigatória");
				return;
			}

			const today = this._getTodayDate();
			const checkDate = new Date(selectedDate);
			checkDate.setHours(0, 0, 0, 0);

            // VALIDAÇÃO DE DATA PASSADA
			if (checkDate < today) {
				datePicker.setValueState("Error");
				datePicker.setValueStateText("A data de entrega deve ser a partir de hoje");
				this._showSuccess("A data de entrega não pode ser anterior a hoje");
			} else {
				datePicker.setValueState("Success");
				datePicker.setValueStateText("");
			}
		},

        // LIMPAR CAMPOS DO FORMULARIO - PUBLICO
		onLimparFormulario: function () {
			this._resetFormFields();
			this._showSuccess("Formulário limpo.");
		},

        // FUNCAO INTERNA - LIMPA OS CAMPOS
		_resetFormFields: function () {
			this.byId("inputDescricao").setValue("").setValueState("None");
			this.byId("inputDataEntrega").setValue("").setValueState("None");
			this.byId("selectPrioridade").setSelectedKey(PRIORITY.MEDIA);
		},

        // ADIÇÃO DE TAREFAS
		onAdicionarTarefa: function () {
			// CONTROLE PARA VALIDAÇÃO DE DADOS
			const descInput = this.byId("inputDescricao");
			const dateInput = this.byId("inputDataEntrega");
			const prioritySelect = this.byId("selectPrioridade");
			
			// TENTA VALIDAR OS DADOS. SE FALHAR, RETORNA
			if (!this._validateFormData(descInput, dateInput)) {
				return; 
			}

			// 3. SE A VALIDAÇÃO PASSOU, OBTÉM OS DADOS FINAIS
			const formData = this._getFormData(descInput, dateInput, prioritySelect);
			
			const newTask = this._createTask(formData);
			this._addTaskToModel(newTask);
			
			this._resetFormFields();
			this._saveTasks();
			this._updateKPIs();
			
			this._showSuccess(`Tarefa "${formData.description}" adicionada com sucesso!`);
		},
		
        // VALIDA CAMPOS DE DESCRIÇÃO E DATA ANTES DE CRIAR A TASK
		_validateFormData: function (descInput, dateInput) {
			const descriptionValue = descInput.getValue().trim(); 
			const dateValue = dateInput.getDateValue();

            // LIMPA QUALQUER ESTADO DE VALIDACAO ANTERIOR
			descInput.setValueState("None");
			dateInput.setValueState("None");

			// VALIDACAO DE TAMANHO
            /*
			if (descriptionValue.length > MAX_LENGTH_DESCRIPTION) {
				descInput.setValueState("Error");
				descInput.setValueStateText(`A descrição não pode exceder ${MAX_LENGTH_DESCRIPTION} caracteres. (Atual: ${descriptionValue.length})`);
				MessageBox.error(`ERRO CRÍTICO: A descrição da tarefa excede o limite de ${MAX_LENGTH_DESCRIPTION} caracteres. A tarefa NÃO será criada.`);
				return false; // **BLOQUEIO DEFINITIVO**
			}*/
			
			// VALIDAÇÃO DE DESCRIÇÃO VAZIA
			if (!descriptionValue) {
				descInput.setValueState("Error");
				descInput.setValueStateText("A descrição da tarefa é obrigatória.");
				MessageBox.error("A descrição da tarefa é obrigatória.");
				return false;
			}
			
			// VALIDAÇÃO DE DATA VAZIA
			if (!dateValue) {
				dateInput.setValueState("Error");
				dateInput.setValueStateText("A data de entrega é obrigatória.");
				MessageBox.error("A data de entrega é obrigatória.");
				return false;
			}

			// VALIDAÇÃO DE DATA PASSADA
			const today = this._getTodayDate();
			const checkDate = new Date(dateValue);
			checkDate.setHours(0, 0, 0, 0);

			if (checkDate < today) {
				dateInput.setValueState("Error");
				dateInput.setValueStateText("A data de entrega deve ser a partir de hoje");
				MessageBox.error("A data de entrega não pode ser anterior a hoje.");
				return false;
			}

			return true;
		},

        // ORGANIZA OS VALORES DO FORMULARIO EM OBJETO
		_getFormData: function (descInput, dateInput, prioritySelect) {
			return {
				description: descInput.getValue().trim(),
				date: dateInput.getDateValue(),
				priority: prioritySelect.getSelectedKey()
			};
		},

        // CRIA OBJETO DE TAREFA A PARTIR DOS DADOS DO FORMULARIO PARA SER EXIBIDO, SALVO E MANIPULADO
		_createTask: function (formData) {
			const deliveryDate = formData.date.toLocaleDateString("pt-BR");
			const creationDate = new Date().toLocaleDateString("pt-BR");
			
			return {
				id: Date.now().toString(),
				description: formData.description,
				priority: formData.priority,
				deliveryDate,
				completed: false,
				creationDate,
				overdue: false,
				deliveryText: this._getDeliveryText(deliveryDate)
			};
		},

        // ADD TAREFA NO JSON, GARANTINDO QUE A UI SEJA ATUALIZADA
		_addTaskToModel: function (task) {
			const model = this.getView().getModel("tasks");
			const tasks = model.getProperty("/tasks") || []; // LE O ARRAY ATUAL, SE NAO HUVER, CRIA LISTA VAAZIA
			tasks.push(task);
			model.setProperty("/tasks", tasks); // ATUALIZA MODELO JSON
		},

        // ATUALIZA KPIS SEMPRE QUE AS TAREFAS MUDAM
		_updateKPIs: function () {
			const tasks = this.getView().getModel("tasks").getProperty("/tasks") || [];
			const kpis = this._calculateKPIs(tasks); //CALCULA OS KPIS
			
			this.getView().getModel("tasks").setProperty("/kpis", kpis);
			this._updateKpiTiles(tasks);
		},

        // FUNÇÃO PARA CALULCAR KPIS DA LISTA DE TAREFAS
		_calculateKPIs: function (tasks) {
			const today = this._getTodayDate();
			let pending = 0;
			let overdue = 0;
			let completed = 0;

            //PERCORRE CADA TAREFA DA LISTA PARA VERIFICAR STATUS E DATAS
			tasks.forEach(task => {
				if (task.completed) {
					completed++;
				} else {
					pending++;
					const deliveryDate = this._parseDate(task.deliveryDate);
					
					if (deliveryDate < today) {
						overdue++;
						task.overdue = true;
					} else {
						task.overdue = false;
					}
					
                    // STRING AMIGAVEL
					task.deliveryText = this._getDeliveryText(task.deliveryDate);
				}
			});

			return {
				totalTasks: tasks.length,
				totalCount: tasks.length,
				pendingCount: pending,
				overdueCount: overdue,
				completedCount: completed
			};
		},

        // ATUALIZA KPIS NA INTERFACE
		_updateKpiTiles: function (tasks) {
			const today = this._getTodayDate();
			const tomorrow = new Date(today);
			tomorrow.setDate(today.getDate() + 1);

			let overdueCount = 0;
			let todayCount = 0;
			let tomorrowCount = 0;

            // PERCORRE CADA TAREFA Q N ESTA CONCLUIDA
			tasks.forEach(task => {
				if (!task.completed && task.deliveryDate) {
					const deliveryDate = this._parseDate(task.deliveryDate);

					if (deliveryDate < today) {
						overdueCount++;
					} else if (deliveryDate.getTime() === today.getTime()) {
						todayCount++;
					} else if (deliveryDate.getTime() === tomorrow.getTime()) {
						tomorrowCount++;
					}
				}
			});

            //ATUALIZA O MODELO JSON COM OS NOVOS VALORES 
			this.getView().getModel("tasks").setProperty("/kpiTiles", {
				overdue: { count: overdueCount, diff: '-15%' },
				today: { count: todayCount, diff: '+0%' },
				tomorrow: { count: tomorrowCount, diff: '-8%' }
			});
			
            // ATUALIZA DATA DE ATUALIZACAO
			this.getView().getModel("tasks").setProperty("/dataAtualizacao", this._formatDateTime(new Date()));
		},

        // FUNÇÃO QUE FILTRA AS TAREFAS COM BASE NA BUSCA DO USUARIO
		onBuscarTarefas: function (oEvent) {
			const query = oEvent.getParameter("newValue"); // CAPTURA O VALOR DIGITADO NO CAMPO DE BUSCA
			const table = this.byId("tabelaTarefas");
			const binding = table.getBinding("items");
			
			if (binding) {
				const filters = query 
					? [new Filter("description", FilterOperator.Contains, query)] 
					: [];
				binding.filter(filters); // APLICA FILTROS
				this.getView().getModel("tasks").setProperty("/kpis/totalCount", binding.getLength()); //ATUALIZA O KPI
			}
		},

        // ABRE O POPUP DE FILTROS
		onFiltroPressionado: function () {
			if (!this._oFilterDialog) {
				this._loadFilterDialog();
			} else {
				this._oFilterDialog.open();
			}
		},

        // CARREGA DINAMICAMENTE O FILTRO - REUTILZADO EM CLIQUES FUTUROS
		_loadFilterDialog: function () {
			Fragment.load({
				id: this.getView().getId(),
				name: "teste.view.FilterDialog", // LAYOUT
				controller: this
			}).then(dialog => {
				this._oFilterDialog = dialog;
				this.getView().addDependent(dialog);
				this._oFilterDialog.open();
			}).catch(error => {
				this._showError("Erro ao carregar o diálogo de filtros.", error);
			});
		},

        // FUNÇÃO PARA LIMPAR FILTROS
		onLimparFiltros: function () {
			this._resetFilters();
			this._applyTableFilters([]); // REMOVE TODOS OS FILTROS DA TABELA
			this._closeFilterDialog();
			this._showSuccess("Filtros removidos.");
		},

        // RESETA OS FILTROS PARA PADRAO
		_resetFilters: function () {
			const statusBtn = this.byId("filtroStatus");
			const prioritySelect = this.byId("filtroPrioridade");
			
			if (statusBtn) statusBtn.setSelectedKey(STATUS.ALL);
			if (prioritySelect) prioritySelect.setSelectedKey(STATUS.ALL);
		},

        // LE OS FILTROS APLICADOS E APLICA NA TABELA
		onAplicarFiltros: function () {
			const filters = this._buildFilters(); // ARRAY DE FILTROS COM BASE NOS VALORES SELECIONADOS
			this._applyTableFilters(filters);
			this._closeFilterDialog();
			this._showSuccess("Filtros aplicados!");
		},

		_buildFilters: function () {
			const statusBtn = this.byId("filtroStatus");
			const prioritySelect = this.byId("filtroPrioridade");
			
			const statusKey = statusBtn ? statusBtn.getSelectedKey() : STATUS.ALL;
			const priorityKey = prioritySelect ? prioritySelect.getSelectedKey() : STATUS.ALL;
			
			const filters = [];
			
			if (statusKey === STATUS.PENDING) {
				filters.push(new Filter("completed", FilterOperator.EQ, false));
			} else if (statusKey === STATUS.COMPLETED) {
				filters.push(new Filter("completed", FilterOperator.EQ, true));
			}

			if (priorityKey !== STATUS.ALL) {
				filters.push(new Filter("priority", FilterOperator.EQ, priorityKey));
			}
			
			return filters;
		},

        // APLICA OS FILTROS PASSADOS NA TABELA
		_applyTableFilters: function (filters) {
			const table = this.byId("tabelaTarefas");
			const binding = table.getBinding("items");
			
			if (binding) {
				binding.filter(filters);
				this.getView().getModel("tasks").setProperty("/kpis/totalCount", binding.getLength()); // ATUALIZA O KPI
			}
		},

        // FECHE O POPUP CASO ELE ESTEJA ABERTO
		_closeFilterDialog: function () {
			if (this._oFilterDialog) {
				this._oFilterDialog.close();
			}
		},

        // FUNÇÃO CHAMADA QUANDO O USUARIO MARCA OU DESMARCA TAREFA COMO CONCLUIDA
		onToggleCompleted: function (oEvent) {
			const context = oEvent.getSource().getBindingContext("tasks");
			
			if (!context) return;
			
			const path = context.getPath();
			const task = this.getView().getModel("tasks").getProperty(path);
			
			this._confirmTaskStatusChange(task, path); // TAREFA ASSOCIADA AO ITEM CLICADO
		},

        // PERGUNTA AO USUARIO SE DESEJA CONCLUIR OU REABRIR A TAREFA
		_confirmTaskStatusChange: function (task, path) {
			const action = task.completed ? "reabrir" : "concluir";
			const message = `Deseja ${action} a tarefa "${task.description}"?`;
			const title = task.completed ? "Reabrir Tarefa" : "Concluir Tarefa";
			
			MessageBox.confirm(message, {
				title,
				actions: [MessageBox.Action.YES, MessageBox.Action.NO],
				emphasizedAction: MessageBox.Action.YES,
				onClose: action => {
					if (action === MessageBox.Action.YES) {
						this._toggleTaskStatus(path, task.completed);
					}
				}
			});
		},

        // STATUS DA TAREFA PARA - COMPLETED
		_toggleTaskStatus: function (path, currentStatus) {
			const model = this.getView().getModel("tasks");
			model.setProperty(`${path}/completed`, !currentStatus);
			
			if (!currentStatus) {
				model.setProperty(`${path}/overdue`, false); // REMOVE A MARCA DE ATRASADA
			}
			
			this._saveTasks();
			this._updateKPIs();
			
			const statusText = currentStatus ? "reaberta" : "concluída";
			this._showSuccess(`Tarefa ${statusText}!`);
		},

        // VISUALIZAÇÃO DOS DETALHES DA TAREFA - NAO PERMITE EDIÇÃO DIRETA
		onEditarTarefa: function (oEvent) {
			const context = oEvent.getSource().getBindingContext("tasks");
			
			if (!context) return;
			
			const task = context.getObject();
			this._showTaskDetails(task);
		},

		_showTaskDetails: function (task) {
			const details = [
				`Descrição: ${task.description}`,
				`Prioridade: ${task.priority}`,
				`Data de Entrega: ${task.deliveryDate}`,
				`Criada em: ${task.creationDate}`,
				`Status: ${task.completed ? 'Concluída' : 'Pendente'}`
			].join('\n');
			
			MessageBox.information(details, {
				title: "Detalhes da Tarefa"
			});
		},

        // FUNÇÃO PARA EXCLUIR TASK
		onExcluirTarefa: function (oEvent) {
			const context = oEvent.getSource().getBindingContext("tasks");
			
			if (!context) {
				MessageBox.error("Não foi possível identificar a tarefa para exclusão.");
				return;
			}

			const path = context.getPath();
			const task = this.getView().getModel("tasks").getProperty(path);
			
			this._confirmTaskDeletion(task, path);
		},

        // MSG DE CONFIRMAÇÃO
		_confirmTaskDeletion: function (task, path) {
			const message = `Tem certeza que deseja excluir a tarefa:\n\n"${task.description}"?\n\nEsta ação não pode ser desfeita.`;
			
			MessageBox.confirm(message, {
				title: "Confirmar Exclusão",
				actions: [MessageBox.Action.DELETE, MessageBox.Action.CANCEL],
				emphasizedAction: MessageBox.Action.CANCEL,
				initialFocus: MessageBox.Action.CANCEL,
				icon: MessageBox.Icon.WARNING,
				onClose: action => {
					if (action === MessageBox.Action.DELETE) {
						this._deleteTask(path, task.description);
					}
				}
			});
		},

        // REMOVE A TAREFA DO MODELO JSON
		_deleteTask: function (path, description) {
			const model = this.getView().getModel("tasks");
			const tasks = model.getProperty("/tasks");
			const index = parseInt(path.split("/").pop(), 10);

			if (index > -1 && index < tasks.length) {
				tasks.splice(index, 1);
				model.setProperty("/tasks", tasks);

				this._saveTasks();
				this._updateKPIs();
				
				this._showSuccess(`Tarefa "${description}" excluída com sucesso!`);
			}
		}
	});
});