ButtonHooksManager.addHandler(['before_posTransactionTenderTransaction','before_posTransactionCash', 'before_posTransactionCreditCard','before_posTransactionCentralGiftCard','before_posTransactionGiftCertificate'],
  function($q,$log, ModelService,$http, Toast,PosFlagControlMain,DocumentPersistedData,NotificationService,ModalSolicitudCoordenadasService,alertService) {
		var deferred = $q.defer();
		var custID = DocumentPersistedData.BillToCustomerData.ID;
		var documentSid = DocumentPersistedData.DocumentInformation.Sid;
        ModelService.get('Document',{sid:documentSid,cols:'*,item.*,coupon.*,discount.*,item.discount.*'}).then(async function(data){
            var thisDocument= data[0]
            console.log("Pos transaction ");
			
			var tipo=99;
			var distinto= false;
			var tieneOrdenCliente = false;

            for(let item of thisDocument.items){
                console.log(item.item_type);
				if(item.item_type == 3){
					tieneOrdenCliente = true;
				}

				if (tipo==99){
					tipo=item.item_type;
				}else if(tipo!=item.item_type){
					distinto=true;
				}
            }

			if(tieneOrdenCliente){
				Toast.Error('Validacion','Tipo de producto no permitido');
                deferred.reject(); 
			}else if(distinto){
				 Toast.Error('Validacion','Solo puede realizar un tipo de transacción Venta/Devolución');
                 deferred.reject(); 
			} else {
				// Continuar con las validaciones adicionales
				
				
				console.log('Revisando la cantidad de Lineas del Documento SID:' + DocumentPersistedData.DocumentInformation.Sid); 
				PosFlagControlMain.CheckIfDocHaveMaxItem(DocumentPersistedData.DocumentInformation.Sid,'').then(function(resultado){
					if (resultado==false)
					{
						PosFlagControlMain.ReturnDocInfo(DocumentPersistedData.DocumentInformation.Sid).then(function(dataDoc){
							console.log("linea 19",dataDoc);

							var reqSettings = {
								url: "/api-arpis/Api.php?url=getConfiguracion",
								method: "POST",
								dataType: "json",
								contentType: 'application/json',
								params: {
									"opc": "MONTO_BASE_RETENCION",
								},
								headers: {
									"accept": "application/json; charset=utf-8;",
									"Access-Control-Allow-Origin": "*"
								}
							};
							$http(reqSettings).then(function (response) {
								var respuesta = response.data[0].ACTIVO;
						
								if(respuesta == 1){
									console.log(response.data[0].VALOR);
									
									if(custID =="" && dataDoc.transaction_total_amt > parseInt(response.data[0].VALOR, 10) && dataDoc.transaction_total_amt > 0
										&& dataDoc.pos_flag1.substring(0, 2)=='00' )
									{
										/*
										console.log('Documento sin Cliente');
										deferred.resolve();*/								
										Toast.Error('Validación','Debe seleccionar un Cliente para este tipo de Documento.');
										deferred.reject(); 
										
									}
									else
									{
										if ((dataDoc.transaction_total_amt>=0) &&(dataDoc.receipt_type==0) && dataDoc.pos_flag1.substring(0, 2)=='00' ){
											
											var reqSettings = {
												url: "/api-arpis/Api.php?url=getConfiguracion",
												method: "POST",
												dataType: "json",
												contentType: 'application/json',
												params: {
													"opc": "MONTO_BASE_RETENCION",
												},
												headers: {
													"accept": "application/json; charset=utf-8;",
													"Access-Control-Allow-Origin": "*"
												}
											};
											$http(reqSettings).then(function (response) {
												try{
													var respuesta = response.data[0].ACTIVO;
													var monto = 1271000;
		
													if(respuesta == 1){
														monto = parseInt(response.data[0].VALOR, 10);
													}
													
													if ((dataDoc.pos_flag1.substring(0, 2)=='00')  && (dataDoc.receipt_type==0)   && (custID =="") && (dataDoc.transaction_total_amt >= monto) )
													{
														console.log('Factura de venta sobre $'+monto+' debe tener cliente'); 
														console.log(dataDoc);
														Toast.Error('Validacion','Factura de venta desde $'+new Intl.NumberFormat('es-CO').format(monto.toFixed(0)) +' que no tenga cliente, debe ser autorizada mediante tarjeta de coordenadas.');
														var arrLetras = ['A','B','C','D','E','F','G','H','I','J'];
														var arrNum = ['1','2','3','4','5'];
														letra1 = arrLetras[Math.floor(Math.random() * arrLetras.length)];
														numero1 = arrNum[Math.floor(Math.random() * arrNum.length)];
														letra2 = arrLetras[Math.floor(Math.random() * arrLetras.length)];
														numero2 = arrNum[Math.floor(Math.random() * arrNum.length)];
														letra3 = arrLetras[Math.floor(Math.random() * arrLetras.length)];
														numero3 = arrNum[Math.floor(Math.random() * arrNum.length)];
														
														var modalOptions =  {
																			closeButtonText: 'Cancelar',
																			headerText: 'Coordenadas',
																			actionButtonText: 'Continuar',
																			bodyText1: 'Favor ingresar coordenadas de autorización',
																			C1: letra1+numero1,
																			C2: letra2+numero2,
																			C3: letra3+numero3
																			};
														setTimeout(	function () { waitingDialog.hide(); }, 0);
														ModalSolicitudCoordenadasService.showModal({}, modalOptions).then
														(function (result) 
															{ 
																if(result == 'Error'){
																	var modalOptions = {
																		  closeButtonText: 'Cerrar',
																		   headerText: 'Error',
																		   bodyText1: 'Las coordenadas ingresadas no son validas.',
																		   bodyText2: ''
																	   };
																	   $(".modal").remove();
																	   $(".modal-backdrop").remove();
																	   setTimeout(function () { waitingDialog.hide(); }, 0);
																	   alertService.showModal({}, modalOptions)
																		   .then(function (result) {
																			   deferred.reject();
																		   });
																	
																}else{	
																	if(result == 'No'){
																		deferred.reject();
																	}else{
																		var reqUploadSettings = {
																					url: "/api-arpis/Api.php?url=getCoordenadas",
																					method: "POST",
																					dataType: "json",
																					contentType: 'application/json',
																					params: {
																						"json": result,
																						"tienda": dataDoc.store_number,
																						"opcion": "FACT_SIN_CLI",
																					},
																				   headers: {
																						"accept": "application/json; charset=utf-8;"
																					}
																		}; 
																		$http(reqUploadSettings).then(function (responseUpload) {
																			var respuesta = responseUpload.data;
																			console.log(respuesta) ;
																			if (respuesta.estado == "error") {
																				var modalOptions555 = {
																				   closeButtonText: 'Cerrar',
																				   headerText: 'Error',
																				   bodyText1: 'Error: '+respuesta.msg,
																				   bodyText2: ''
																				};
																				setTimeout(function () { waitingDialog.hide(); }, 0);
																				alertService.showModal({}, modalOptions555)
																				   .then(function (result) {
																					   deferred.reject();
																				   });
																			}else{
																				if(respuesta[0].ESTADO == "0"){
																					var modalOptions555 = {
																					   closeButtonText: 'Cerrar',
																					   headerText: 'Error',
																					   bodyText1: 'Las coordenadas ingresadas no son validas',
																					   bodyText2: ''
																					};
																					setTimeout(function () { waitingDialog.hide(); }, 0);
																					alertService.showModal({}, modalOptions555)
																					   .then(function (result) {
																						   deferred.reject();
																					   });
																				}else{
																					console.log("estamos OK");
																					deferred.resolve();
																				}			
																			}											
																		}, function (error) {		
																			var modalOptions555 = {
																			   closeButtonText: 'Cerrar',
																			   headerText: 'Error',
																			   bodyText1: 'Error: No fue posible conectarse con servidor de validaciones',
																			   bodyText2: ''
																			};
																			setTimeout(function () { waitingDialog.hide(); }, 0);
																			alertService.showModal({}, modalOptions555)
																			   .then(function (result) {
																				   deferred.reject();
																			   });
																		
																		});
																		
																	}	
																}
															}
														);
													}else{
														deferred.resolve();
													}	
													
											
												}catch(err){
													console.log(err);
												}
											});
		
										}else if ((dataDoc.transaction_total_amt<0) &&(dataDoc.receipt_type==1) && (dataDoc.pos_flag1.substring(0, 1)!='00' ))
											if(custID ==""){
												Toast.Error('Validación','Debe seleccionar un Cliente para este tipo de Documento.'); 
												deferred.reject(); 
											}else{	
												deferred.resolve();
											}
										else 
										{
											console.log('Total del Documento y Tipo de Documento no es compatible. Total:' + dataDoc.transaction_total_amt + ', Tipo Venta:' + dataDoc.receipt_type); 
											Toast.Error('Validacion','El total del documento y el Tipo de Documento no coincide');
											deferred.reject(); 
										}	
									}	
								}else{
									Toast.Error('Validación','No se encontro monto base.'); 
									deferred.reject(); 	
								}
							});

							
						
						}).catch(function(err){
							console.log(err); 
							Toast.Error('Error','Error:' + err);
							deferred.reject();
						});
					}
					else
					{
						console.log('Maximo numero de lineas'); 
						Toast.Error('Validacion','Se ha exedido el máximo numero de líneas en el documento Max Bol:'+ sessionStorage.getItem("PFCONTROL_MAXLINEBOL") + ', Max Fac/NC:' +sessionStorage.getItem("PFCONTROL_MAXLINEOT")+ '. Elimine las que estan de más para poder procesar.');
						deferred.reject(); 
					}
				}).catch(function(err){
					console.log(err); 
					Toast.Error('Error','Error:' + err);
					deferred.reject();
				});
			}
        });	
		return deferred.promise;	
  }
);
