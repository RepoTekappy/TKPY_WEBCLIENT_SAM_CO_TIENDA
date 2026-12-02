/**
 * V.1.0
 * ButtonHook corre antes de Print/Update de Document
 * Procesa de forma especial los documentReturn
 * Para enviar DTE a ARPIS
 */
ButtonHooksManager.addHandler(['before_navPosTenderUpdateOnly','before_navPosTenderPrintUpdate'],
  async function($q,$log,$uibModal, ExternalDataService,ModelService,$http, Toast,modalNCReqInfService,PrintersService,ModelService2,alertService, NotificationService) {
	console.log("estoy dentro de antes del print")
	var deferred = $q.defer();
	var NroCopia=1;
	var DocType;
	var proceso = "";
	
	scope = ExternalDataService.scope; 

	switch(scope.document.pos_flag1.substring(0,2))
	{
		case "00": 
			DocType='00';
			blnNotificar=true;
			proceso = "FACTURACION_DTE"
			break;
		case "01":     
			DocType='01';
			blnNotificar=true;
			proceso = "FACTURACION_NC";
			break;
		case "02":
			DocType='02';
			blnNotificar=true;
			proceso = "FACTURACION_NC";
			break;
	}

	function logFact(mensaje){
		var reqSettings = {
			url: "/api-arpis/Api.php?url=logVentas",
			method: "POST",
			dataType: "json",
			contentType: 'application/json',
			params: {
				"condicion": "facturacion",
				"msg": mensaje,
			},
			headers: {
				"accept": "application/json; charset=utf-8;",
				"Access-Control-Allow-Origin": "*"
			}
		  };

		$http(reqSettings);
	}

	function logVenta(mensaje){
		var reqSettings = {
			url: "/api-arpis/Api.php?url=logVentas",
			method: "POST",
			dataType: "json",
			contentType: 'application/json',
			params: {
				"condicion": "venta",
				"msg": mensaje,
			},
			headers: {
				"accept": "application/json; charset=utf-8;",
				"Access-Control-Allow-Origin": "*"
			}
		  };

		$http(reqSettings);
	}

	function getCurrentFormattedDate() {
		const now = new Date();
		const year = now.getFullYear();
		const month = String(now.getMonth() + 1).padStart(2, '0'); // Meses van de 0 a 11
		const day = String(now.getDate()).padStart(2, '0');
		const hours = String(now.getHours()).padStart(2, '0');
		const minutes = String(now.getMinutes()).padStart(2, '0');
		const seconds = String(now.getSeconds()).padStart(2, '0');

		return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
	}

	
	function updateInvoice(scope, $q, tracking_number, hash, cufe, fiscal_document_number, tipo_cufe, nombre, fecha, qr, tipo)
	{
		var deferred = $q.defer();
		var promise = deferred.promise;
		/*
		ModelService.get('Document', { sid: scope.document.sid })
		.then(function(invoiceDoc)
		{
			scope.document = invoiceDoc[0];
			
			let serie = tracking_number.split("-")[0];
			let foliocompleto = tracking_number.replace(/-/g, "");
			console.log("serie "+ serie);
			console.log("foliocompleto "+ foliocompleto);
			
			scope.document.customer_field = serie;
			scope.document.udf_clob1 = qr;

			var parteLongitud = Math.ceil(cufe.length / 4);
			var parte1 = cufe.slice(0, parteLongitud);
			var parte2 = cufe.slice(parteLongitud, parteLongitud * 2);
			var parte3 = cufe.slice(parteLongitud * 2, parteLongitud * 3);
			var parte4 = cufe.slice(parteLongitud * 3);

			scope.document.custom0 = parte1;
			scope.document.custom1 = parte2;
			scope.document.custom2 = parte3;
			scope.document.custom3 = parte4;

			scope.document.udf_string2 = hash;
			scope.document.custom4 = tipo_cufe;
			scope.document.custom5 = nombre;
			scope.document.custom7 = fecha;

			scope.document.created_datetime = scope.document.modified_datetime;
			scope.document.post_date = scope.document.modified_datetime;


			scope.document.comment2 = 'RP';
			//scope.document.comment2 = Comment2;
			if (tracking_number != "")
			{
				scope.document.tracking_number = foliocompleto;
				scope.document.fiscal_document_number = fiscal_document_number;
			}

			//Datos de finalización
			var tipo_doc = "";
			if(tipo == "00"){
				tipo_doc = 'FACTURA';
			}else{
				tipo_doc = 'NC'
			}

			var reqValidate = {
				url: "/api-arpis/Api.php?url=getDatosFinalizacion",
				method: "POST",
				dataType: "json",
				params: {"opc": tipo_doc
				 },
				headers: { "accept":"text/json; charset=ISO-8859-1;", "auth-session":sessionStorage.getItem("PRISMAUTH")}
			};

			$http(reqValidate).then(function(response){
				try{
					scope.document.lty_total_redeem_pgm_name = response.data[0].RANGO ;
					scope.document.lty_start_balance = response.data[0].COD_DIAN;
	
					scope.document.save().then(function(data)
					{
						deferred.resolve(true);
						console.log(scope.document);
					});
				}catch(err){
					console.log(err);
					deferred.reject();
				}

				
			})
		}, function(){deferred.reject('');
		});*/

		let serie = tracking_number.split("-")[0];
		let foliocompleto = tracking_number.replace(/-/g, "");
		console.log("serie "+ serie);
		console.log("foliocompleto "+ foliocompleto);
		
		scope.document.customer_field = serie;
		scope.document.udf_clob1 = qr;

		var parteLongitud = Math.ceil(cufe.length / 4);
		var parte1 = cufe.slice(0, parteLongitud);
		var parte2 = cufe.slice(parteLongitud, parteLongitud * 2);
		var parte3 = cufe.slice(parteLongitud * 2, parteLongitud * 3);
		var parte4 = cufe.slice(parteLongitud * 3);

		//Datos de finalización
		var tipo_doc = "";
		if(tipo == "00"){
			tipo_doc = 'FACTURA';
		}else{
			tipo_doc = 'NC'
		}

		var reqValidate = {
			url: "/api-arpis/Api.php?url=getDatosFinalizacion",
			method: "POST",
			dataType: "json",
			params: {"opc": tipo_doc
			 },
			headers: { "accept":"text/json; charset=ISO-8859-1;", "auth-session":sessionStorage.getItem("PRISMAUTH")}
		};

		if(!fecha){
			fecha = getCurrentFormattedDate();
		}

	
		$http(reqValidate).then(function(response){
			try{
				var reqValidateFact = {
					url: "/api-arpis/Api.php?url=updateFact",
					method: "POST",
					dataType: "json",
					params: {
						"customer_field": serie,
						"udf_clob1": qr,
						"custom0": parte1,
						"custom1": parte2,
						"custom2": parte3,
						"custom3": parte4,
						"custom4": tipo_cufe,
						"custom5": nombre,
						"custom7": fecha,
						"udf_string2": hash,
						"version_wc" : version_wc, 
						"fecha_ref": scope.document.modified_datetime,
						"tracking_no": foliocompleto,
						"fiscal_doc_no": fiscal_document_number,
						"lty_total_redeem_pgm_name": response.data[0].RANGO,
						"lty_start_balance": response.data[0].COD_DIAN,
						"sid" : scope.document.sid,
		
					 },
					headers: { "accept":"text/json; charset=ISO-8859-1;", "auth-session":sessionStorage.getItem("PRISMAUTH")}

				};
				$http(reqValidateFact).then(function(response){
					deferred.resolve(true)
				})
			}catch(err){
				console.log(err);
				deferred.reject();
			}

			
		})
		
		return promise;			
	}
		
	function SearchInfoOriginalDocument(scope,$q,invc_sid){
		var deferredOD = $q.defer();
		var promiseOD= deferredOD.promise;
		var headers;
		var incluirColCentral;
		if (scope.prefs.centrals_returns_enabled) {
			headers = {'Centrals-Mode': 'Primary'};
			incluirColCentral=',from_centrals';
		}
		$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - Buscando Info Doc Original en PRISM");

		ModelService.get('Document', { 
			cols:'tracking_number,POS_flag1,CREATED_DATETIME,store_code,workstation_number'+ incluirColCentral ,
			filter: 'sid,eq,'+invc_sid
		}, headers).then(function(invoiceDocOD){
			if (invoiceDocOD.length==0)
			{
				$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - No encontro Info Doc Original SID:" + invc_sid);

				deferredOD.reject('Error buscando el documento original de la Nota de Cr\u00E9dito. No se encontro');
				
			}
			else
			{
				var invcOriginal = invoiceDocOD[0];
				var TipoDocOrig=invcOriginal.pos_flag1.substring(0,2);
				$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - Encontro Info Doc Original SID:" + invc_sid + ", Tipo Doc Orig:" + TipoDocOrig +  ", Tienda:" + invcOriginal.store_code + ", Folio:" + invcOriginal.tracking_number +  ", Fecha:" + invcOriginal.created_datetime);
				var dateSinHora= invcOriginal.created_datetime.replace('T',' ').split(' ')[0];
				$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - fecha sin hora:" + dateSinHora);
				//var dateDoc = new Date(dateSinHora);

				//dateDoc = new Date(dateSinHora.split('/')[2]+'-'+dateSinHora.split('/')[1]+'-'+dateSinHora.split('/')[0]);

				//var dateDocFormated= dateDoc.getFullYear() +'-' + (dateDoc.getMonth()+1).toString().padStart(2, "0") +'-' + dateDoc.getDate().toString().padStart(2, "0");
				var dateDocFormated="";
				var dateDocFormatedV9="";
				var caractersplit="";
				if (dateSinHora.indexOf("-")>0)//Hora com -
					caractersplit="-";
				else
					caractersplit="/";

				
				if (dateSinHora.split(caractersplit)[2].length==4)//la fecha viene con el año al final
				{
					if(dateSinHora.split(caractersplit)[1].padStart(2, "0") <= 12 ){
						dateDocFormated= dateSinHora.split(caractersplit)[2] +'-' + dateSinHora.split(caractersplit)[1].padStart(2, "0") +'-' + dateSinHora.split(caractersplit)[0].padStart(2, "0");
						dateDocFormatedV9= dateSinHora.split(caractersplit)[0].padStart(2, "0")  +'/' + dateSinHora.split(caractersplit)[1].padStart(2, "0") +'/' + dateSinHora.split(caractersplit)[2];
					}else{
						dateDocFormated= dateSinHora.split(caractersplit)[2]  +'-' + dateSinHora.split(caractersplit)[0].padStart(2, "0")+'-' + dateSinHora.split(caractersplit)[1].padStart(2, "0");
						dateDocFormatedV9= dateSinHora.split(caractersplit)[0].padStart(2, "0")   +'/' + dateSinHora.split(caractersplit)[2]+'/' + dateSinHora.split(caractersplit)[1].padStart(2, "0");
					
					}
				}
				else
				{
					if(dateSinHora.split(caractersplit)[1].padStart(2, "0") <= 12){
					
						dateDocFormated= dateSinHora.split(caractersplit)[0] +'-' + dateSinHora.split(caractersplit)[1].padStart(2, "0") +'-' + dateSinHora.split('-')[2].padStart(2, "0");
						dateDocFormatedV9= dateSinHora.split(caractersplit)[2].padStart(2, "0")  +'/' + dateSinHora.split(caractersplit)[1].padStart(2, "0") +'/' + dateSinHora.split('-')[0];
					}else{
						dateDocFormated= dateSinHora.split(caractersplit)[0]  +'-' + dateSinHora.split('-')[2].padStart(2, "0")+'-' + dateSinHora.split(caractersplit)[1].padStart(2, "0");
						dateDocFormatedV9= dateSinHora.split(caractersplit)[2].padStart(2, "0")   +'/' + dateSinHora.split('-')[0]+'/' + dateSinHora.split(caractersplit)[1].padStart(2, "0");
					}	
				}

					
				
				
				

				$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - Despues de Formatear fecha:" + dateDocFormated);
				//var dateDocFormatedV9= (dateDoc.getMonth()+1).toString().padStart(2, "0")  +'/' + dateDoc.getDate().toString().padStart(2, "0") + '/' + dateDoc.getFullYear();

				

				//var result = TipoDocOrig+String.fromCharCode(165)+invcOriginal.tracking_number+String.fromCharCode(165)+dateDocFormated+String.fromCharCode(165)+invcOriginal.pos_flag1+String.fromCharCode(165)+invcOriginal.store_code+String.fromCharCode(165)+invcOriginal.workstation_number+String.fromCharCode(165)+dateDocFormatedV9; 
				var result = TipoDocOrig+";"+invcOriginal.tracking_number+";"+dateDocFormated+";"+invcOriginal.pos_flag1+";"+invcOriginal.store_code+";"+invcOriginal.workstation_number+";"+dateDocFormatedV9;
				deferredOD.resolve(result);
			}
		},function(){deferredOD.reject('Error buscando el documento original de la Nota de Cr\u00E9dito');});

	return promiseOD;
	}

	function ValidateIfReqInfoDocOriginal(scope,$q,DocType){
		var deferredIDO= $q.defer();
		var promiseIDO= deferredIDO.promise;

		if (DocType=='01') //VERIFICAR SI TIENE INFO DEL DOC ORIGINAL
		{
			
			if (scope.document.ref_sale_sid == "")
			{
				if (scope.document.comment1!='')//ES UNA DEVOLUCION DE IRS
				{
					//REF;39 BOLETA ELECT;2884667;1;121;18/07/2023;MPOnline
					Comment1=scope.document.comment1;
					//39;546;2023-07-18;39 BOLETA ELECT;;;07/18/2023
					var fechaFormatoAnoMesDia= Comment1.split(';')[5].split('/')[2] + '-' + Comment1.split(';')[5].split('/')[1]  + '-' + Comment1.split(';')[5].split('/')[0] 
					deferredIDO.resolve(Comment1.split(';')[1].substring(0,2)+ ";"+ Comment1.split(';')[2]+ ";"+fechaFormatoAnoMesDia+ ";"+ Comment1.split(';')[1]+ ";"+Comment1.split(';')[4]+ ";"+Comment1.split(';')[3]+ ";"+Comment1.split(';')[5]);
				}
				else//NO ES UNA DEVOLUCION DE IRS
				{
						var modalOptions = {
						closeButtonText: 'Cancelar',
						actionButtonText: 'Continuar',
						headerText: 'Solicitud de informaci\u00F3n adicional Nota de Cr\u00E9dito',
						bodyText1: 'Esta Nota de Cr\u00E9dito no posee los datos de la Factura Original. Por favor complete los siguientes datos. ' 
					};
					
					modalNCReqInfService.showModal({}, modalOptions)
					.then(function (resultContinuar) {
						if (resultContinuar.split(';')[0]=="Si") 
						{
							var dateDocOrig = new Date(resultContinuar.split(';')[3]);
							var dateDocFormated= dateDocOrig.getFullYear() +'-' + (dateDocOrig.getMonth()+1).toString().padStart(2, "0") +'-' + dateDocOrig.getDate().toString().padStart(2, "0");
							var dateDocFormatedV9= (dateDocOrig.getMonth()+1).toString().padStart(2, "0")  +'/' + dateDocOrig.getDate().toString().padStart(2, "0") + '/' + dateDocOrig.getFullYear();
							
							//39;546;2023-07-18;39 BOLETA ELECT;;;07/18/2023
							infoFCOriginalNC =  resultContinuar.split(';')[2].substring(0,2)+";"+resultContinuar.split(';')[1]+";"+dateDocFormated+";"+resultContinuar.split(';')[2]+";"+";"+";"+dateDocFormatedV9; 
							Comment1 = "REF:" + resultContinuar.split(';')[2] + ";"+resultContinuar.split(';')[1] + ";;;" + dateDocFormatedV9;
							deferredIDO.resolve(infoFCOriginalNC);
						}
						else
						{
							deferredIDO.reject("No");
						}
					});
				}
				
				
			}
			else
			{
					SearchInfoOriginalDocument(scope,$q, scope.document.ref_sale_sid)
				.then(function(dataReturn){
					//Comment1 ="REF:" + dataReturn.split(String.fromCharCode(165))[3] + ";"+dataReturn.split(String.fromCharCode(165))[1] + ";" + dataReturn.split(String.fromCharCode(165))[5] + ";" + dataReturn.split(String.fromCharCode(165))[4] + ";" + dataReturn.split(String.fromCharCode(165))[6];
					//Comment1 ="REF:39 BOLETA ELECT;1028;1;001;16/02/2023
					Comment1 ="REF:" + dataReturn.split(';')[3] + ";"+dataReturn.split(';')[1] + ";" + dataReturn.split(';')[5] + ";" + dataReturn.split(';')[4] + ";" + dataReturn.split(';')[6];
					deferredIDO.resolve(dataReturn); //"39;1028;16-02-2023;39 BOLETA ELECT;001;1;16/02/2023"
						

				})
				.catch(function(err){
					deferredIDO.reject(err);
					
					
				});
			}
			
			
		}
		else
			deferredIDO.resolve("");
		
		return promiseIDO;
	}

	var version_wc = 4.2;

	var reqVersion = {
		url: "/api-arpis/Api.php?url=getVersionWebClient",
		method: "POST",
		dataType: "json",
		params: {"sid": scope.document.sid, 
				"version": version_wc
			},
		headers: { "accept":"text/json; charset=ISO-8859-1;", "auth-session":sessionStorage.getItem("PRISMAUTH")}
	};

	var respuesta = await $http(reqVersion);
	console.log(respuesta);
	
	//alert('Tipo Documento: ' + scope.document.pos_flag1);
	//Toast.Success('Facturación Electrónica', scope.document.pos_flag1 + ' generada exitosamente: ');
	//Toast.Error('Facturación Electrónica','No se pudo actualizar el documento en PRISM con la información Fiscal.');
	//TEKAPPY: Facturacion manual solo si se marco en ESTE documento (fact_man_sid = sid del documento)
	if(sessionStorage.getItem("fact_man") == "true" && sessionStorage.getItem("fact_man_sid") == String(scope.document.sid)){
		//TEKAPPY: no se cierra con facturacion manual sin folio grabado. Si el campo tiene un folio valido y aun no
		//esta en la base (por ejemplo se remarco el check con el pago ya tomado), se graba aqui.
		var folioPantalla = "";
		try { folioPantalla = String(angular.element('#factMan')[0].value || '').trim(); } catch (eFolio) { }
		var folioBase = "";
		try {
			var respFolio = await $http({ url: "/api-arpis/Api.php?url=getFactMan", method: "POST", params: { "sid": scope.document.sid }, headers: { "accept": "application/json; charset=utf-8;" } });
			if (respFolio && respFolio.data && respFolio.data.estado == "ok") { folioBase = String(respFolio.data.folio || ""); }
		} catch (eLee) { }
		var regexFolio = /^[A-Za-z]+-\d+$/;
		if (!regexFolio.test(folioBase) && regexFolio.test(folioPantalla)) {
			try {
				var respGraba = await $http({ url: "/api-arpis/Api.php?url=guardarFactMan", method: "POST", params: { "sid": scope.document.sid, "valor": folioPantalla }, headers: { "accept": "application/json; charset=utf-8;" } });
				if (respGraba && respGraba.data && respGraba.data.estado == "ok") { folioBase = folioPantalla.toUpperCase(); }
			} catch (eGraba) { }
		}
		if (!regexFolio.test(folioBase)) {
			Toast.Error('Facturación manual', 'Falta el folio manual. Ingréselo con el formato LETRAS-NÚMERO (ej. CFDE-1) o desmarque Facturación manual.');
			deferred.reject();
		} else {
			logVenta('Facturacion manual (sin factura electronica) sid ' + scope.document.sid + ' folio ' + folioBase);
			deferred.resolve();
		}
	}
	else if((scope.document.transaction_total_amt > 0 && DocType =='00') || (scope.document.transaction_total_amt < 0 && DocType =='01') || (scope.document.transaction_total_amt < 0 && DocType =='02')) 
		{
			console.log("SID : ");
			console.log(scope.document.sid);
			console.log(scope.document);
	
			console.log("DocType");
			console.log(DocType);
		
			console.log(proceso);


			//Datos de finalización
			var tipo_doc = "";
			if(DocType == "00"){
				tipo_doc = 'FACTURA';
			}else{
				tipo_doc = 'NC'
			}

			var reqValidate = {
				url: "/api-arpis/Api.php?url=getDatosFinalizacion",
				method: "POST",
				dataType: "json",
				params: {"opc": tipo_doc
				 },
				headers: { "accept":"text/json; charset=ISO-8859-1;", "auth-session":sessionStorage.getItem("PRISMAUTH")}
			};

			$http(reqValidate).then(function(response){
				try{
					var mensaje = "";
					console.log(response.data[0]);
					if( response.data[0].RANGO == "" || response.data[0].RANGO == null ){
						mensaje += "Rango de folio indefinido,";
					};
					if(response.data[0].COD_DIAN == "" || response.data[0].COD_DIAN == null){
						mensaje += "Codigo DIAN indefinido,";
					};

					if(mensaje != ""){
						Toast.Error(mensaje + " por favor contacte a soporte");
						deferred.reject();
					}else{
						var reqValidateFoliosRest = {
							url: "/api-arpis/Api.php?url=sendFacturacion",
							method: "POST",
							dataType: "json",
							params: {"sid": scope.document.sid, 
									"proceso": proceso
							 },
							headers: { "accept":"text/json; charset=ISO-8859-1;", "auth-session":sessionStorage.getItem("PRISMAUTH")}
						};
						
						var blnContinuarFE = true;
						
						waitingDialog.show('Iniciando Proceso de Notificaci\u00F3n de  Documento Electr\u00F3nico');
				
				
						$http(reqValidateFoliosRest).then(async function(responseValFacElec){
							console.log(responseValFacElec);
							
							//$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - Proceso de validacion respondio");
							
							if (responseValFacElec.status == 200) 
							{
								var dataResponseValFacElec = responseValFacElec.data;
								
				
								var factResp = responseValFacElec.data;
								
								var respStatus = factResp.estado || factResp.status;

								if (respStatus != "ERROR")
								{
									var jsonRespuesta = {};
									var montos_iguales = true;
									if(factResp.datos_proceso){ //Datos de facturación normal
										jsonRespuesta = factResp.datos_proceso;
									}else{ //Datos de facturación de la consulta (folio emitido previamente)
										jsonRespuesta.consecutivo_documento = factResp.cust_field + "-" + factResp.fiscal_doc_no;
										jsonRespuesta.hash = '094f800a2f989571...';
										jsonRespuesta.cufe = factResp.custom0 + factResp.custom1 + factResp.custom2 + factResp.custom3;
										jsonRespuesta.fiscal_document_number = factResp.fiscal_doc_no;
										jsonRespuesta.tipo_cufe = factResp.custom4;
										jsonRespuesta.nombre =  'ad09005187320...'; //Dato por defecto
										jsonRespuesta.fecha_respuesta = factResp.custom7;
										jsonRespuesta.qr_code = factResp.Udf_Clob;
										if(factResp.monto_total != scope.document.transaction_total_amt){
											montos_iguales = false;
										}else{
											if(tipo_doc != 'NC'){
												var reqUpdate = {
													url: "/api-arpis/Api.php?url=moverFolio",
													method: "POST",
													dataType: "json",
													params: {},
													headers: { "accept":"text/json; charset=ISO-8859-1;", "auth-session":sessionStorage.getItem("PRISMAUTH")}
												};

												await $http(reqUpdate);
											}
											
										}
									}

									if(!montos_iguales){
										setTimeout(function () { waitingDialog.hide(); }, 0);
										Toast.Error('Error al generar factura', 'Monto de factura es distinto al del documento : ' + factResp.monto_total);
									}else{
										// Update fields PRISM
										updateInvoice(scope, $q, jsonRespuesta.consecutivo_documento, jsonRespuesta.hash, jsonRespuesta.cufe, jsonRespuesta.fiscal_document_number, jsonRespuesta.tipo_cufe, jsonRespuesta.nombre, jsonRespuesta.fecha_respuesta, jsonRespuesta.qr_code, DocType)
										.then(function(resultUpdate)
										{
											if (resultUpdate === true)
											{
												//$(".modal").remove();
												//$(".modal-backdrop").remove();
												setTimeout(function () { waitingDialog.hide(); }, 0);
												
					
												if (DocType=='00'){
													Toast.Success('Factura Electrónica Generada y Firmada Exitosamente. Numero de Folio: ' + jsonRespuesta.consecutivo_documento);
													logFact('Respuesta Prism: Factura Electrónica Generada y Firmada Exitosamente. Numero de Folio: ' + jsonRespuesta.consecutivo_documento);
												}
													
												if (DocType=='01'){
													Toast.Success('Nota de Credito Factura Electrónica Generada y Firmada Exitosamente. Numero de Folio: ' + jsonRespuesta.consecutivo_documento);
													logFact('Respuesta Prism: Nota de Credito Factura Electrónica Generada y Firmada Exitosamente. Numero de Folio: ' + jsonRespuesta.consecutivo_documento);
												}
													
												
												logVenta('Transaccion finalizada con exito');
												deferred.resolve();
													//PrintersService.Print(Impresora, FolioNo,NroCopia, true, 'document', scope.document.sid,DisenoImp).then(function(data){
													//$log.log('Impresion realizada');                                                            
													//deferred.resolve();
														
													//}).catch(function(err){
													//	$log.log(err);
													//	Toast.Error('Error al imprimir');
														//deferred.resolve();
													
													//});
					
					
												//deferred.resolve();
											}
											else
											{
												var Error1 = '';
												var Error2 = '';
												setTimeout(function () { waitingDialog.hide(); }, 0);
					
												try {
													Error1 = 'Falla en actualizacion del Folio';
													Error2 = '';
													logFact("Respuesta Prism : " + Error1);
													logVenta('Transaccion con errores en facturación: ' + Error1 );
												} catch (error) {}
												
												var modalOptions = {
													closeButtonText: 'Cerrar',
													headerText: 'Error',
													bodyText1: Error1,
													bodyText2: Error2
												};
												alertService.showModal({}, modalOptions)
												.then(function(result) {
													$(".modal").remove();
													$(".modal-backdrop").remove();
													deferred.reject();
												});
											}
										})
										.catch(function(err) {
											setTimeout(function () { waitingDialog.hide(); }, 0);
											var modalOptions555 = {
												closeButtonText: 'Cerrar',
												headerText: 'Error',
												bodyText1: 'Error: ' + err,
												bodyText2: ''
											};
											logFact("Respuesta Prism : " + err);
											logVenta('Transaccion con errores en facturación: ' + err )
											alertService.showModal({}, modalOptions555)
											.then(function(result) {
												$(".modal").remove();
												$(".modal-backdrop").remove();
												deferred.reject();
											});
										});
									}
								
									
									
								}else{
									setTimeout(function () { waitingDialog.hide(); }, 0);
									var msgStatus = factResp.pos_mensaje || factResp.mensaje;

									if (!msgStatus) {
										Toast.Error('Error al generar factura', 'Facturador no retorno mensaje');
										logFact('Error al generar factura : Facturador no retorno mensaje');
										logVenta('Error al generar factura : Facturador no retorno mensaje')
										
									}else{
										/*
										if(msgStatus.includes("Documento emitido previamente")){
											var reqValidacion = {
												url: "/api-arpis/Api.php?url=getCamposFinalizacion",
												method: "POST",
												dataType: "json",
												params: {"sid": scope.document.sid, 
												},
												headers: { "accept":"text/json; charset=ISO-8859-1;", "auth-session":sessionStorage.getItem("PRISMAUTH")}
											};

											$http(reqValidacion).then(function (resultado){
												var jsonResponse = angular.fromJson(resultado.data);
        										console.log(jsonResponse.data[0]);
											});
						
										}else{*/
											//datos dummy
											//var msgStatus = "Error de ejecución (103)";
											Toast.Error('Error al generar factura', 'Status: ' + msgStatus);
											logFact("Respuesta Prism : 'Error al generar factura Status: " + msgStatus);
											logVenta('Transaccion con errores en facturación: Error al generar factura Status: ' + msgStatus)

											
											if(msgStatus.includes("103")){
												NotificationService.addAlert("El servicio del facturador no se encuentra operativo, por lo que no se puede generar el documento tributario y deberá crear un documento manual."+
													" _____________________________________________________________________ Para guardar la venta, usted debe seleccionar 'factura manual' y presionar 'guardar' en la ventana de detalle de productos"+
													" _____________________________________________________________________ Para retomar el proceso de facturación de la venta, se debe continuar desde Transacciones Pendientes, una vez que el servicio de facturación se encuentre disponible", "Error del facturador");
											}
										//}
										
									}
									
									deferred.reject(); 
								}
							}
							else									
							{
								setTimeout(function () { waitingDialog.hide(); }, 0);
								console.log("Error de comunicación");
								logFact('Respuesta Prism : Respuesta de Redeban ' +  responseValFacElec.data.pos_mensaje);
								logVenta('Transaccion con errores en facturación: error de comunicacion');
								Toast.Error('Respuesta de Redeban', responseValFacElec.data.pos_mensaje)
								deferred.reject();
							}
						},  function(errorLogin){
							setTimeout(function () { waitingDialog.hide(); }, 0);
							if (errorLogin.status=="555")//ERROR DEL PROXYAPP
							{    
								Toast.Error('Comunicación','Error 555 de comunicación con el EniacProxyApp.');
								logFact('Respuesta Prism : Comunicación Error 555 de comunicación con el EniacProxyApp.');
								logVenta('Transaccion con errores en facturación: error 555');
								deferred.reject();
							}
							else if (errorLogin.status=="501")//ERROR DEL PROXYAPP
							{
								logFact('Respuesta Prism : Comunicación No hay comunicación con la aplicación EniacProxyApp. Por favor cierre el PRISM Proxy y la aplicación EniacProxyApp y vuelva a iniciar.');
								logVenta('Transaccion con errores en facturación: No hay comunicación con la aplicación');
								Toast.Error('Comunicación',' No hay comunicación con la aplicación EniacProxyApp. Por favor cierre el PRISM Proxy y la aplicación EniacProxyApp y vuelva a iniciar.');
								deferred.reject();
							}
							else
							{		
								console.log("Error de comunicacion 2");
								logFact('Respuesta Prism : Comunicación ERROR : Problemas en la comunicación con el facturador, intentelo denuevo');
								logVenta('Transaccion con errores en facturación:  Problemas en la comunicación con el facturador, intentelo denuevo');
								Toast.Error('Comunicación',"ERROR : " +  " Problemas en la comunicación con el facturador, intentelo denuevo");
								deferred.reject();
							}
						})
					}
				}catch(err){
					console.log(err);
					var error = err + "";
					var mensaje = "Falta configuración de datos fiscales para la impresión , por favor contacte a soporte";

					Toast.Error(mensaje);
					deferred.reject();
				}

				
			})
			
			
		}
	else
	{
		Toast.Error('Validación','El total del documento y el tipo de Documento no coincide, vuelva a la pantalla anterior y seleccione el tipo de documento correcto.');
		deferred.reject();
	}
							

  	return deferred.promise;
  }

);