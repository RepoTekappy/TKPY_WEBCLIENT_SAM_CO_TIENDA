/**/
ButtonHooksManager.addHandler(
  ["before_navPosTransactionPrint"],
  function (
    $q,
    $uibModal,
    SharedData,
    ModelService,
    ModelService2,
    NotificationService,
    ExternalDataService,
    $http,
    Toast,
    VouControlMain,
    Toast,
    SlipControlMain,
    modalService,
    $log,
    ModalSolicitudCoordenadasService,
    alertService,
    md5
  ) {
    console.log("llamada a login");
    console.log(this);
    var deferred = $q.defer();

    deferred.resolve();

    return deferred.promise;
  }
);

/*
 * V1.1
 * ButtonHook corre antes de Print/Update del voucher
 * Procesa las devoluciones de los voucher
 * Envia DTE 52 (Guia de despacho electronica) a ARPIS
 */

ButtonHooksManager.addHandler(
  ["before_recvUpdateOnly", "before_recvPrintUpdate"],
  function (
    $q,
    $uibModal,
    SharedData,
    ModelService,
    ModelService2,
    NotificationService,
    ExternalDataService,
    $http,
    Toast,
    VouControlMain,
    Toast,
    SlipControlMain,
    modalService,
    $log,
    ModalSolicitudCoordenadasService,
    alertService
  ) {
    var DocType = "";
    var deferred = $q.defer();
    var sharedData = SharedData;
    scope = ExternalDataService.scope;
    console.log(sharedData);
    console.log(scope);
    // Voucher return

    if (sharedData.receiving.voucher.info.voutype == 1) {


      var continuarDevolucion = function (scope, DocType, deferred, sharedData){
        VouControlMain.CheckIfDocHaveMaxItem(
          sharedData.receiving.voucher.info.sid,
          "I"
        )
          .then(function (resultado) {
            if (resultado == false || sharedData.receiving.voucher.info.vendcode == 'CD') {
              deferred.resolve();
              Toast.Success("ASN generado Exitosamente ");
            } else {
              console.log("Maximo numero de lineas");
              Toast.Error(
                "Validacion",
                "Se ha exedido el maximo numero de lineas en el documento. Elimine las que estan de más para poder procesar. (" + sharedData.receiving.voucher.recvitem.length  + ")" 
              );
              //deferred.resolve();
              deferred.reject();
            }
          })
          .catch(function (err) {
            console.log(err);
            Toast.Error("Error", "Error:" + err);
            deferred.reject();
          });
      }

      var coordenadas = function(scope, DocType, deferred, sharedData){
		  console.log("coordenadas 1");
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

                var opcCoord = "ASN";
                if(sharedData.receiving.voucher.info.vendcode == 'ST'){
                  opcCoord = "DEV_ST"
                }

                var reqUploadSettings = {
                      url: "/api-arpis/Api.php?url=getCoordenadas",
                      method: "POST",
                      dataType: "json",
                      contentType: 'application/json',
                      params: {
                        "json": result,
                        "tienda": sharedData.receiving.voucher.info.storeno,
                        "opcion": opcCoord,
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

                      //Se modifica campo hist_discount_reason5 para casos en tabla document			
                      //Se formatean coordenadas a enviar. Formato {"A1":"1","B2":"2","C3":"3"} pasa a "A1:1,B2:2,C3:3"
                      const jsonCoordString = result;
                      const parsedCoordObject = JSON.parse(jsonCoordString);
        
                      const formatedCoords = Object.entries(parsedCoordObject)
                      .map(([key, value]) => `${key}:${value}`)
                      .join(',');
        
                      console.log(formatedCoords); // Output: "A1:1,B2:2,C3:3"

                      var reqUploadSettings = {
                        url: "/api-arpis/Api.php?url=putResponsableCoordenadas",
                        method: "POST",
                        dataType: "json",
                        contentType: 'application/json',
                        params: {
                          "sid": sharedData.receiving.voucher.info.sid,
                          "tienda": sharedData.receiving.voucher.info.storeno,
                          "id_accion": respuesta[0].ID_ACCION,
                          "id_usuario": respuesta[0].ID_USUARIO,
                          "nombre_usuario_tarjeta": respuesta[0].NOMBRE_USUARIO_TARJETA,
                          "coordenadas": formatedCoords
                        },
                        headers: {
                          "accept": "application/json; charset=utf-8;"
                        }
                      }; 
        
                      $http(reqUploadSettings)


                      continuarDevolucion(scope, DocType, deferred, sharedData);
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
      }

      //Consulta de coordenadas para devoluciones
      var codProveedor = sharedData.receiving.voucher.info.vendcode;


      if(codProveedor == 'CD'){

        var reqSettings = {
          url: "/api-arpis/Api.php?url=getConfiguracion",
          method: "POST",
          dataType: "json",
          contentType: 'application/json',
          params: {
              "opc": "ACTIVAR_DEVOLUCION_CD",
          },
          headers: {
              "accept": "application/json; charset=utf-8;",
              "Access-Control-Allow-Origin": "*"
          }
        };
        $http(reqSettings).then(function (response) {
          var respuesta = response.data[0].ACTIVO;
          if(respuesta == 1){
            coordenadas(scope, DocType, deferred, sharedData);
          }else{
            continuarDevolucion(scope, DocType, deferred, sharedData);
          }
        });

        
      }else{
        deferred.reject();
      }
     
    } else {
      var infoRec = sharedData.receiving.voucher.recvitem;

      var showNotification = false;

      ModelService2.get("Receiving", {
        sid: sharedData.receiving.voucher.info.sid,
        cols: "sid,AsnNo,slipflag,StoreNo",
      }).then(async function (vouAsn) {
        console.log(vouAsn[0]);

        // V1.2 - Items desde BD via api-tekappy (homologado con MX).
        // SharedData.receiving.voucher.recvitem solo trae lo cargado en pantalla.
        var arrItems;
        try {
          var responseItems = await $http({
            url: "/api-tekappy/Api.php?url=getVoucherItems",
            method: "POST",
            dataType: "json",
            contentType: "application/json",
            params: { sid: sharedData.receiving.voucher.info.sid },
            headers: { accept: "application/json; charset=utf-8;" },
          });
          if (!Array.isArray(responseItems.data)) {
            throw "Respuesta inválida de getVoucherItems";
          }
          // PHP devuelve numeros como string ("10" < "9" en comparacion de texto)
          arrItems = responseItems.data.map(function (item) {
            item.QTY = Number(item.QTY);
            item.ORIG_QTY = Number(item.ORIG_QTY);
            return item;
          });
        } catch (errItems) {
          console.log(errItems);
          Toast.Error(
            "Consulta",
            "Error: No se pudieron obtener los items del voucher. Intente nuevamente."
          );
          deferred.reject();
          return;
        }
        if (vouAsn[0].slipflag == 0) {
          //VOUCHER DE ASN
          if (vouAsn[0].asnno != null && vouAsn[0].asnno != "") {
            //Para permitir solo recepcionar si viene de un ASN
            var MensajeASN =
              "Hay diferencias  entre la cantidad original y la cantidad escaneada.<br>";
            MensajeASN =
              MensajeASN +
              "Se dará entrada solo a lo escaneado si las unidades recibidas son menor o igual a lo enviado.<br>";
            MensajeASN =
              MensajeASN +
              "Si hay sobrantes, solo se recibirá las unidades originalmente enviadas. <br>";
            MensajeASN =
              MensajeASN +
              "Las diferencias serán notificadas por correo para su regularización a traves de otra guía.<br>";
            MensajeASN =
              MensajeASN +
              "¿Desea continuar?. A continuación las discrepancias.<br><br>";
            MensajeASN =
              MensajeASN +
              "<center><table border='1'><tr><tr><td align='center' style='background-color:black;color:white'>ALU</td><td align='center' style='background-color:black;color:white'>Enviado</td><td align='center' style='background-color:black;color:white'>Escaneado</td><td align='center' style='background-color:black;color:white'>Diferencia</td></tr>";

            var modalOptions = {
              closeButtonText: "NO",
              actionButtonText: "SI",
              bodyText: MensajeASN,
              headerText: "Confirmar Recepcion de CD a Tienda",
            };

            var todasLinesEnCero = true;
            for (var i = 0; i < arrItems.length; i++) {
              if (arrItems[i].QTY != arrItems[i].ORIG_QTY) {
                var intDiferencia = arrItems[i].QTY - arrItems[i].ORIG_QTY;
                modalOptions.bodyText =
                  modalOptions.bodyText +
                  " <tr><td >" +
                  arrItems[i].ALU +
                  "</td><td align='center'>" +
                  arrItems[i].ORIG_QTY +
                  "</td><td align='center'>" +
                  arrItems[i].QTY +
                  "</td><td align='center'>";
                if (intDiferencia > 0)
                  modalOptions.bodyText =
                    modalOptions.bodyText + "+ " + intDiferencia + "</td></tr>";
                else
                  modalOptions.bodyText =
                    modalOptions.bodyText +
                    "- " +
                    intDiferencia * -1 +
                    "</td></tr>";
                showNotification = true;
              }

              if (arrItems[i].QTY != 0) {
                todasLinesEnCero = false;
              }
            }
            modalOptions.bodyText =
              modalOptions.bodyText + " </table></center>";

            if (showNotification) {
              //Consulta de configuracion
              var reqSettings = {
                url: "/api-arpis/Api.php?url=logRecepcion",
                method: "POST",
                dataType: "json",
                contentType: 'application/json',
                params: {
                    "condicion": "con_diferencias",
                    "msg": '[Usuario:' + sharedData.receiving.voucher.session.employeename +'][tracking-no: ' + sharedData.receiving.voucher.info.trackingno + '] Se encontraron diferencias en la recepción.'
                },
                headers: {
                    "accept": "application/json; charset=utf-8;",
                    "Access-Control-Allow-Origin": "*"
                }
              };
              $http(reqSettings);


              modalService.showModal({}, modalOptions).then(function (confirm) {

                var reqSettings = {
                  url: "/api-arpis/Api.php?url=logRecepcion",
                  method: "POST",
                  dataType: "json",
                  contentType: 'application/json',
                  params: {
                      "condicion": "con_diferencias",
                      "msg": '[Usuario:' + sharedData.receiving.voucher.session.employeename +'][tracking-no: ' + sharedData.receiving.voucher.info.trackingno + '] Se encontraron diferencias en la recepción y se muestra el modal, opcion seleccionada: '+ confirm
                  },
                  headers: {
                      "accept": "application/json; charset=utf-8;",
                      "Access-Control-Allow-Origin": "*"
                  }
                };
                $http(reqSettings);

                var coordenadas = function(scope, DocType, deferred, sharedData, coordConfig, storenoTienda){
					console.log("coordenadas 2");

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
                         		console.log("coordConfig = "+coordConfig);
								console.log("storenoTienda = "+storenoTienda);
								console.log(sharedData);
								console.log(DocType);
								console.log(scope);
                          var reqUploadSettings = {
                                url: "/api-arpis/Api.php?url=getCoordenadas",
                                method: "POST",
                                dataType: "json",
                                contentType: 'application/json',
                                params: {
                                  "json": result,
                                  "tienda": sharedData.receiving.voucher.info.storeno,
                                  "opcion": coordConfig,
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

                                //Se modifica campo hist_discount_reason5 para casos en tabla document			
                                //Se formatean coordenadas a enviar. Formato {"A1":"1","B2":"2","C3":"3"} pasa a "A1:1,B2:2,C3:3"
                                const jsonCoordString = result;
                                const parsedCoordObject = JSON.parse(jsonCoordString);
                  
                                const formatedCoords = Object.entries(parsedCoordObject)
                                .map(([key, value]) => `${key}:${value}`)
                                .join(',');
                  
                                console.log(formatedCoords); // Output: "A1:1,B2:2,C3:3"

                                var reqUploadSettings = {
                                  url: "/api-arpis/Api.php?url=putResponsableCoordenadas",
                                  method: "POST",
                                  dataType: "json",
                                  contentType: 'application/json',
                                  params: {
                                    "sid": sharedData.receiving.voucher.info.sid,
                                    "tienda": sharedData.receiving.voucher.info.storeno,
                                    "id_accion": respuesta[0].ID_ACCION,
                                    "id_usuario": respuesta[0].ID_USUARIO,
                                    "nombre_usuario_tarjeta": respuesta[0].NOMBRE_USUARIO_TARJETA,
                                    "coordenadas": formatedCoords
                                  },
                                  headers: {
                                    "accept": "application/json; charset=utf-8;"
                                  }
                                }; 
                  
                                $http(reqUploadSettings);
                                
//deferred.resolve();
                  //*******************CODIGO ENIAC**************************
                  ModelService2.get("Receiving", {
                    sid: sharedData.receiving.voucher.info.sid,
                    cols: "sid,rowversion,storeno,origstoreno,recvitem.*",
                  }).then(
                    function (voucherDoc) {
                      var vou = voucherDoc[0];
					  var tipoTranpaso = "RECEPCION";
					  if(vou.storeno != vou.origstoreno){
						var tipoTranpaso = "TRANSFERENCIA";
					  }
                      var blnContinuar = true;
                      var blnActualizacionTotal = false;
                      var i = 0;
                      var ResultArr = [];
                      var TotalUpdateEnviados = 0;
                      var TotalUpdateExitoso = 0;

                      if (arrItems.length > 0) {
                        var promiseArr = [];
                        do {
                          //var ResultUpdateItem="";
                          arrItems[i].ITEM_NOTE1 = arrItems[i].QTY;
                          TotalUpdateEnviados = TotalUpdateEnviados + 1;

                          //if (arrItems[i].QTY > arrItems[i].ORIG_QTY)
                          if (arrItems[i].QTY != arrItems[i].ORIG_QTY) {
                            promiseArr.push(
                              VouControlMain.UpdateItem(
                                vou.sid,
                                arrItems[i],
								tipoTranpaso
                              ).then(function (resultado) {
                                if (resultado == true) {
                                  TotalUpdateExitoso = TotalUpdateExitoso + 1;
                                  if (
                                    TotalUpdateEnviados == TotalUpdateExitoso
                                  ) {
                                    Toast.Success(
                                      "Recepción procesada exitosamente"
                                    );
                                    deferred.resolve(true);
                                  }
                                } else {
                                  Toast.Error(
                                    "Actualizacion",
                                    "Error 1: No se pudo procesar la Recepción por problemas en la actualización de los items"
                                  );
                                  deferred.reject();
                                }
                              })
                            );
                          } else {
                            TotalUpdateExitoso = TotalUpdateExitoso + 1;
                            if (
                              arrItems.length <= i + 1 &&
                              TotalUpdateEnviados == TotalUpdateExitoso
                            ) {
                              Toast.Success("Recepción procesada exitosamente");
                              deferred.resolve(true);
                            }
                          }
                          i = i + 1;

                          if (arrItems.length <= i) {
                            blnContinuar = false;
                          }
                        } while (blnContinuar == true);

                        $q.all([promiseArr.promise]).then(function (
                          ResultUpdateItem
                        ) {
                          return ResultUpdateItem;
                        });
                      } else {
                        Toast.Error(
                          "Consulta",
                          "Error: No se encontro ninguna linea en la Recepción"
                        );
                        deferred.reject();
                      }
                    },
                    function (error) {
                      Toast.Error("Consulta", "Error:" + error.statusTex);
                      deferred.reject();
                    }
                  );

                  //*********************************************************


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
                }


                if (confirm == "Si") {

                  var coordConfig = "ASN";

                  console.log(sharedData);
                          
                  if(sharedData.receiving.voucher.origstoreno == sharedData.receiving.voucher.storeno){
                    console.log("Recepción desde cd");
                    coordConfig = "ASN_DIF_CD";
                  }


                  coordenadas(scope, DocType, deferred, sharedData, coordConfig, sharedData.receiving.voucher.storeno);
                  
                } else {
                  deferred.reject();
                }
              });
            } else {
               //Consulta de configuracion
              var reqSettings = {
                url: "/api-arpis/Api.php?url=logRecepcion",
                method: "POST",
                dataType: "json",
                contentType: 'application/json',
                params: {
                    "condicion": "sin_diferencias",
                    "msg": '[Usuario:' + sharedData.receiving.voucher.session.employeename +'][tracking-no: ' + sharedData.receiving.voucher.info.trackingno + '] No se encontraron diferencias en la recepción.'
                },
                headers: {
                    "accept": "application/json; charset=utf-8;",
                    "Access-Control-Allow-Origin": "*"
                }
              };
              $http(reqSettings);

              Toast.Success("Recepción procesada exitosamente");
              deferred.resolve();
            }
          } else {
            Toast.Error(
              "Validación",
              "Error: No puede generar una Recepción de mercancia sin un ASN asociado."
            );
            deferred.reject();
          }
        } else {
          //VOUCHER SLIP
          var lstItemsToSLIP = "";

          var MensajeSLIP =
            "Hay diferencias  entre la cantidad enviada y la cantidad escaneada.<br>";
          MensajeSLIP =
            MensajeSLIP +
            "Este voucher se recepcionará con el 100% de unidades enviadas y se generará una transferencia a la tienda Origen para sacar las unidades  que NO RECIBIERON de su inventario.<br>";
          MensajeSLIP =
            MensajeSLIP +
            "Esta discrepancia en la recepción será notificada por correo para su regularización.<br>";
          MensajeSLIP =
            MensajeSLIP +
            "¿Desea continuar?. A continuación las discrepancias:<br><br>";
          MensajeSLIP =
            MensajeSLIP +
            "<center><table><tr><td align='center' style='background-color:black;color:white'>ALU</td><td align='center' style='background-color:black;color:white'>Enviado</td><td align='center' style='background-color:black;color:white'>Escaneado</td><td align='center' style='background-color:black;color:white'>Diferencia</td></tr>";

          var modalOptions = {
            closeButtonText: "NO",
            actionButtonText: "SI",
            bodyText: MensajeSLIP,
            headerText: "Confirmar Recepcion de Transferencia entre Tienda",
          };

          for (var i = 0; i < arrItems.length; i++) {
            if (arrItems[i].QTY != arrItems[i].ORIG_QTY) {
              var intDiferencia = arrItems[i].QTY - arrItems[i].ORIG_QTY;
              modalOptions.bodyText =
                modalOptions.bodyText +
                " <tr><td >" +
                arrItems[i].ALU +
                "</td><td align='center'>" +
                arrItems[i].ORIG_QTY +
                "</td><td align='center'>" +
                arrItems[i].QTY +
                "</td><td align='center'>";
              if (intDiferencia > 0)
                modalOptions.bodyText =
                  modalOptions.bodyText + "+ " + intDiferencia + "</td></tr>";
              else
                modalOptions.bodyText =
                  modalOptions.bodyText +
                  "- " +
                  intDiferencia * -1 +
                  "</td></tr>";

              showNotification = true;

              if (arrItems[i].QTY < arrItems[i].ORIG_QTY) {
                var cantidadItemsDevolver = arrItems[i].ORIG_QTY - arrItems[i].QTY;
                lstItemsToSLIP =
                  lstItemsToSLIP +
                  arrItems[i].ITEM_SID +
                  "|" +
                  cantidadItemsDevolver +
                  ";";
              }
            }
          }
          modalOptions.bodyText = modalOptions.bodyText + " </table></center>";
          if (showNotification) {
             //Consulta de configuracion
             var reqSettings = {
              url: "/api-arpis/Api.php?url=logRecepcion",
              method: "POST",
              dataType: "json",
              contentType: 'application/json',
              params: {
                  "condicion": "con_diferencias",
                  "msg": '[Usuario:' + sharedData.receiving.voucher.session.employeename +'][tracking-no: ' + sharedData.receiving.voucher.info.trackingno + '] Se encontraron diferencias en la recepción.'
              },
              headers: {
                  "accept": "application/json; charset=utf-8;",
                  "Access-Control-Allow-Origin": "*"
              }
            };
            $http(reqSettings);



            modalService.showModal({}, modalOptions).then(function (confirm) {
              var reqSettings = {
                url: "/api-arpis/Api.php?url=logRecepcion",
                method: "POST",
                dataType: "json",
                contentType: 'application/json',
                params: {
                    "condicion": "con_diferencias",
                    "msg": '[Usuario:' + sharedData.receiving.voucher.session.employeename +'][tracking-no: ' + sharedData.receiving.voucher.info.trackingno + '] Se encontraron diferencias en la recepción y se muestra el modal, opcion seleccionada: '+ confirm
                },
                headers: {
                    "accept": "application/json; charset=utf-8;",
                    "Access-Control-Allow-Origin": "*"
                }
              };
              $http(reqSettings);
              
              
              console.log(sharedData.receiving.voucher.info.vendcode);
              if (confirm == "Si") {

                var coordenadas = function(scope, DocType, deferred, sharedData){
					console.log("coordenadas 3");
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
                                  "tienda": sharedData.receiving.voucher.info.storeno,
                                  "opcion": "ASN",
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

                                //Se modifica campo hist_discount_reason5 para casos en tabla document			
                                //Se formatean coordenadas a enviar. Formato {"A1":"1","B2":"2","C3":"3"} pasa a "A1:1,B2:2,C3:3"
                                const jsonCoordString = result;
                                const parsedCoordObject = JSON.parse(jsonCoordString);
                  
                                const formatedCoords = Object.entries(parsedCoordObject)
                                .map(([key, value]) => `${key}:${value}`)
                                .join(',');
                  
                                console.log(formatedCoords); // Output: "A1:1,B2:2,C3:3"

                                var reqUploadSettings = {
                                  url: "/api-arpis/Api.php?url=putResponsableCoordenadas",
                                  method: "POST",
                                  dataType: "json",
                                  contentType: 'application/json',
                                  params: {
                                    "sid": sharedData.receiving.voucher.info.sid,
                                    "tienda": sharedData.receiving.voucher.info.storeno,
                                    "id_accion": respuesta[0].ID_ACCION,
                                    "id_usuario": respuesta[0].ID_USUARIO,
                                    "nombre_usuario_tarjeta": respuesta[0].NOMBRE_USUARIO_TARJETA,
                                    "coordenadas": formatedCoords
                                  },
                                  headers: {
                                    "accept": "application/json; charset=utf-8;"
                                  }
                                }; 
                  
                                $http(reqUploadSettings);
                                
                                //Continuar con recepción

                                waitingDialog.show(
                                  "Generando Recepcion y Transferencia de retorno con Discrepancias"
                                );

                                ModelService2.get("Receiving", {
                                  sid: sharedData.receiving.voucher.info.sid,
                                  cols: "sid,rowversion,storeno,origstoreno,recvitem.*",
                                }).then(
                                  function (voucherDoc) {
                                    var vou = voucherDoc[0];
                                    var blnContinuar = true;
                                    var blnActualizacionTotal = false;
                                    var i = 0;
                                    var ResultArr = [];
                                    var TotalUpdateEnviados = 0;
                                    var TotalUpdateExitoso = 0;
                          
                                    var tipoTranpaso = "RECEPCION";
                                    if(vou.storeno != vou.origstoreno){
                                      var tipoTranpaso = "TRANSFERENCIA";
                                    }
                
                                    if (arrItems.length > 0) {
                                      var promiseArr = [];
                                      do {
                                        //var ResultUpdateItem="";
                                        arrItems[i].ITEM_NOTE1 = arrItems[i].QTY;
                                        TotalUpdateEnviados = TotalUpdateEnviados + 1;
                                        console.log("recvitem-> qty", arrItems[i].QTY);
                                        console.log(
                                          "recvitem-> origqty",
                                          arrItems[i].ORIG_QTY
                                        );
                                        if (arrItems[i].QTY != arrItems[i].ORIG_QTY) {
                                          //Varia de la Recepcion de ASN porque para Transferencias se debe recibir el 100% de lo enviado
                                          promiseArr.push(
                                            VouControlMain.UpdateItem(
                                              vou.sid,
                                              arrItems[i],
                                tipoTranpaso
                                            ).then(function (resultado) {
                                              if (resultado == true) {
                                                TotalUpdateExitoso = TotalUpdateExitoso + 1;
                                                if (TotalUpdateEnviados == TotalUpdateExitoso) {
                                                  if (lstItemsToSLIP != "") {
                                                    lstItemsToSLIP = lstItemsToSLIP.substring(
                                                      0,
                                                      lstItemsToSLIP.length - 1
                                                    );
                
                                                    var reqCreateSLIP = {
                                                      url: "/v1/rest/CALLCREATESLIP",
                                                      method: "POST",
                                                      dataType: "json",
                                                      data: {
                                                        ITEMS_TO_SLIP: lstItemsToSLIP,
                                                        STORE_SID:
                                                          sharedData.receiving.voucher.info
                                                            .storesid,
                                                        SBS_SID:
                                                          sharedData.receiving.voucher.info
                                                            .sbssid,
                                                        SLIP_STORE_SID:
                                                          sharedData.receiving.voucher.info
                                                            .slipstoresid,
                                                        TRACKING_NO:
                                                          sharedData.receiving.voucher.info
                                                            .trackingno,
                                                      },
                                                      headers: {
                                                        accept:
                                                          "text/json; charset=ISO-8859-1;",
                                                        "auth-session":
                                                          sessionStorage.getItem("PRISMAUTH"),
                                                      },
                                                    };
                
                                                    $log.log(
                                                      new Date().getHours() +
                                                        ":" +
                                                        new Date().getMinutes() +
                                                        ":" +
                                                        new Date().getSeconds() +
                                                        " - Enviando a Crear SLIP de DISCREPANCIA"
                                                    );
                
                                                    $http(reqCreateSLIP).then(
                                                      function (resCreateSLIP) {
                                                        if (resCreateSLIP.status == 200) {
                                                          var dataResponse = resCreateSLIP.data;
                                                          var respStatus = dataResponse
                                                            .split(String.fromCharCode(165))[0]
                                                            .split(":")[1];
                                                          if (respStatus == "0") {
                                                            setTimeout(function () {
                                                              waitingDialog.hide();
                                                            }, 0);
                                                            Toast.Success(
                                                              "Recepción procesada exitosamente"
                                                            );
                                                            deferred.resolve(true);
                                                          } else {
                                                            setTimeout(function () {
                                                              waitingDialog.hide();
                                                            }, 0);
                                                            var msgStatus = dataResponse
                                                              .split(
                                                                String.fromCharCode(165)
                                                              )[1]
                                                              .split(":")[1];
                
                                                            Toast.Error(
                                                              "No se pudo generar la transferencia de DISCREPANCIA.",
                                                              "Error: " +
                                                                respStatus +
                                                                ", Mensaje: " +
                                                                msgStatus
                                                            );
                                                            deferred.reject();
                                                          }
                                                        } else {
                                                          setTimeout(function () {
                                                            waitingDialog.hide();
                                                          }, 0);
                                                          Toast.Error(
                                                            "Comunicación",
                                                            "Error de comunicación con el EniacProxyApp, No se pudo crear la Transferencia de la Discrepancia: Estatus. " +
                                                              resCreateSLIP.status +
                                                              ", " +
                                                              resCreateSLIP.statusText
                                                          );
                                                          deferred.reject();
                                                        }
                                                      },
                                                      function (errorLogin) {
                                                        setTimeout(function () {
                                                          waitingDialog.hide();
                                                        }, 0);
                                                        if (errorLogin.status == "555") {
                                                          //ERROR DEL PROXYAPP
                                                          Toast.Error(
                                                            "Comunicación",
                                                            "Error 555 de comunicación con el EniacProxyApp."
                                                          );
                                                          deferred.reject();
                                                        } else if (errorLogin.status == "501") {
                                                          //ERROR DEL PROXYAPP
                                                          Toast.Error(
                                                            "Comunicación",
                                                            " No hay comunicación con la aplicación EniacProxyApp. Por favor cierre el PRISM Proxy y la aplicación EniacProxyApp y vuelva a iniciar."
                                                          );
                                                          deferred.reject();
                                                        } else {
                                                          Toast.Error(
                                                            "Comunicación",
                                                            "ERROR: " + errorLogin.statusTex
                                                          );
                                                          deferred.reject();
                                                        }
                                                      }
                                                    );
                                                  } else {
                                                    setTimeout(function () {
                                                      waitingDialog.hide();
                                                    }, 0);
                                                    Toast.Success(
                                                      "Recepción procesada exitosamente"
                                                    );
                                                    deferred.resolve(true);
                                                  }
                                                }
                                              } else {
                                                setTimeout(function () {
                                                  waitingDialog.hide();
                                                }, 0);
                                                Toast.Error(
                                                  "Actualizacion",
                                                  "Error 1: No se pudo procesar la Recepción por problemas en la actualización de los items"
                                                );
                                                deferred.reject();
                                              }
                                            })
                                          );
                                        } else {
                                          TotalUpdateExitoso = TotalUpdateExitoso + 1;
                                          if (
                                            arrItems.length <= i + 1 &&
                                            TotalUpdateEnviados == TotalUpdateExitoso
                                          ) {
                                            setTimeout(function () {
                                              waitingDialog.hide();
                                            }, 0);
                                            Toast.Success("Recepción procesada exitosamente");
                                            deferred.resolve(true);
                                          }
                                        }
                                        i = i + 1;
                
                                        if (arrItems.length <= i) {
                                          blnContinuar = false;
                                        }
                                      } while (blnContinuar == true);
                
                                      $q.all([promiseArr.promise]).then(function (
                                        ResultUpdateItem
                                      ) {
                                        return ResultUpdateItem;
                                      });
                                    } else {
                                      setTimeout(function () {
                                        waitingDialog.hide();
                                      }, 0);
                                      Toast.Error(
                                        "Consulta",
                                        "Error: No se encontro ninguna linea en la Recepción"
                                      );
                                      deferred.reject();
                                    }
                                  },
                                  function (error) {
                                    setTimeout(function () {
                                      waitingDialog.hide();
                                    }, 0);
                                    Toast.Error("Consulta", "Error:" + error.statusTex);
                                    deferred.reject();
                                  }
                                );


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
                }

                coordenadas(scope, DocType, deferred, sharedData);

              } else {
                deferred.reject();
              }
            });
          } else {
             //Consulta de configuracion
             var reqSettings = {
              url: "/api-arpis/Api.php?url=logRecepcion",
              method: "POST",
              dataType: "json",
              contentType: 'application/json',
              params: {
                  "condicion": "sin_diferencias",
                  "msg": '[Usuario:' + sharedData.receiving.voucher.session.employeename +'][tracking-no: ' + sharedData.receiving.voucher.info.trackingno + '] No se encontraron diferencias en la recepción.'
              },
              headers: {
                  "accept": "application/json; charset=utf-8;",
                  "Access-Control-Allow-Origin": "*"
              }
            };
            $http(reqSettings);

            Toast.Success("Recepción procesada exitosamente");
            deferred.resolve();
          }
        }
      });
    }
    return deferred.promise;
  }
);

ButtonHooksManager.addHandler(
  ["before_slipUpdateOnly", "before_slipPrintUpdate"],
  function (
    $q,
    $uibModal,
    TransferSlip,
    SharedData,
    ModelService,
    ModelService2,
    ExternalDataService,
    $http,
    Toast,
    SlipControlMain,
    ModalSolicitudCoordenadasService,
    alertService
  ) {
    var DocType = "";
    var deferred = $q.defer();
    var sharedData = SharedData;
    scope = ExternalDataService.scope;

    function updateVoucher(scope, $q, Folio, Comment2, status, TED) {
      var deferred = $q.defer();
      var promise = deferred.promise;

      ModelService.get("Receiving", {
        sid: sharedData.receiving.voucher.info.sid,
      }).then(
        function (voucherDoc) {
          scope.document = voucherDoc[0];
          if (Comment2 != "") scope.document.comment2 = Comment2;
          if (Folio != "") {
            scope.document.tracking_number = Folio;
            scope.document.fiscal_document_number = Folio;
          }
          if (status != "") scope.document.status = status;
          if (TED != "") scope.document.approvnotes = TED;
          scope.document.save().then(function (data) {
            deferred.resolve(true);
          });
        },
        function () {
          deferred.reject("");
        }
      );

      return promise;
    }

    console.log("Transfer slip :");
    console.log(sharedData);
    console.log(TransferSlip);
    console.log(TransferSlip.slip);
    // Transfer Slip
    //if (TransferSlip.slip.sid == "")//TEMPORAL
    if (TransferSlip.slip.sid != "") {
      //Validar si el From Store es Distinto al To Store

      if (TransferSlip.slip.instoresid != TransferSlip.slip.outstoresid) {
        ModelService.get('Store', {
          sid: TransferSlip.slip.instoresid,
          cols:
            'store_code'
        }).then(function (data){
          console.log(data);
          if(data[0].store_code == "006"){// codigo de tienda SAS

            var coordenadas = function(scope, DocType, deferred, sharedData){
              console.log("coordenadas 1");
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
                                "tienda": TransferSlip.slip.origstoreno,
                                "opcion": "DEV_ST",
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
                              SlipControlMain.CheckIfDocHaveMaxItem(TransferSlip.slip.sid, "ST")
                              .then(function (resultado) {
                                if (resultado == false) {
                                  deferred.resolve();
                                  Toast.Success("Transferencia generada exitosamente ");
                                } else {
                                  console.log("Maximo numero de lineas");
                                  Toast.Error(
                                    "Validacion",
                                    "Se ha exedido el maximo número de lineas en el documento:" +
                                      TransferSlip.slip.lineitems +
                                      ". Elimine las que estan de más para poder procesar."
                                  );
                                  //d.resolve();
                                  deferred.reject();
                                }
                              })
                              .catch(function (err) {
                                console.log(err);
                                Toast.Error("Error", "Error:" + err);
                                deferred.reject();
                              });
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
              }

            var arrItems = TransferSlip.Items;
            var respuestaSkus = "";
            var respuestaQty = "";

            for (const transferencia_item of arrItems) {
              if(transferencia_item.itemnote2 == "" || transferencia_item.itemnote2 == null){
                respuestaSkus += "\n" + transferencia_item.alu + "\n";
              }
              if(transferencia_item.qty > 1){
                respuestaQty += "\n" + transferencia_item.alu + "\n";
              }
            }

            if(respuestaSkus != ""){
              Toast.Error(
                "Validación Folios",
                "Los siguientes items no tienen folios asignados: " + respuestaSkus
              );
            }
    
            if(respuestaQty != ""){
              Toast.Error(
                "Validación Cantidad",
                "Los siguientes artículos contienen mas de un item: " + respuestaQty
              );
            }
    
            if(respuestaQty != "" || respuestaSkus != ""){
              deferred.reject();
            }else{

              var reqSettings = {
                url: "/api-arpis/Api.php?url=getConfiguracion",
                method: "POST",
                dataType: "json",
                contentType: 'application/json',
                params: {
                    "opc": "ACTIVAR_DEVOLUCION_ST",
                },
                headers: {
                    "accept": "application/json; charset=utf-8;",
                    "Access-Control-Allow-Origin": "*"
                }
              };
              $http(reqSettings).then(function (response) {
                var respuesta = response.data[0].ACTIVO;
                if(respuesta == 1){
                  var fechaEdit = document.getElementById("slipLastEditDate").value;
                  var diaComparar = parseInt(response.data[0].VALOR, 10);
      
                  let partesFecha = fechaEdit.split("/");
                  let dia = parseInt(partesFecha[0], 10);
      
                 
                    //VALIDAR SI TIENE LA CANTIDAD DE LINEAS PERMITIDAS
                    SlipControlMain.CheckIfDocHaveMaxItem(TransferSlip.slip.sid, "ST")
                    .then(function (resultado) {
                      if (resultado == false) {
                        if (dia > diaComparar) {
                          coordenadas(scope, DocType, deferred, sharedData);
                        }else{
                          deferred.resolve();
                          Toast.Success("Transferencia generada exitosamente ");
                        } 
                      } else {
                        console.log("Maximo numero de lineas");
                        Toast.Error(
                          "Validacion",
                          "Se ha excedido el maximo número de lineas en el documento (cantidad ingresada: " +
                            TransferSlip.slip.lineitems +
                            ", cantidad tope: "+ 10 + "). Elimine las que estan de más para poder procesar."
                        );
                        //d.resolve();
                        deferred.reject();
                      }
                    })
                    .catch(function (err) {
                      console.log(err);
                      Toast.Error("Error", "Error:" + err);
                      deferred.reject();
                    });
                  
                }else{
                  //VALIDAR SI TIENE LA CANTIDAD DE LINEAS PERMITIDAS
                  SlipControlMain.CheckIfDocHaveMaxItem(TransferSlip.slip.sid, "ST")
                  .then(function (resultado) {
                    if (resultado == false) {
                      deferred.resolve();
                      Toast.Success("Transferencia generada exitosamente ");
                    } else {
                      console.log("Maximo numero de lineas");
                      Toast.Error(
                        "Validacion",
                        "Se ha exedido el maximo número de lineas en el documento:" +
                          TransferSlip.slip.lineitems +
                          ". Elimine las que estan de más para poder procesar."
                      );
                      //d.resolve();
                      deferred.reject();
                    }
                  })
                  .catch(function (err) {
                    console.log(err);
                    Toast.Error("Error", "Error:" + err);
                    deferred.reject();
                  });
                }
              });
              
            }
          }else{
            //VALIDAR SI TIENE LA CANTIDAD DE LINEAS PERMITIDAS
            SlipControlMain.CheckIfDocHaveMaxItem(TransferSlip.slip.sid, "F")
            .then(function (resultado) {
              if (resultado == false) {
                deferred.resolve();
                Toast.Success("Transferencia generada exitosamente ");
              } else {
                console.log("Maximo numero de lineas");
                Toast.Error(
                  "Validacion",
                  "Se ha exedido el maximo numero de lineas en el documento Max:" +
                    sessionStorage.getItem("PFCONTROL_MAXLINEOT") +
                    ". Elimine las que estan de más para poder procesar."
                );
                //d.resolve();
                deferred.reject();
              }
            })
            .catch(function (err) {
              console.log(err);
              Toast.Error("Error", "Error:" + err);
              deferred.reject();
            });
          }
        });
      } else {
        Toast.Error(
          "Validacion",
          "La tienda origen debe ser distinta a la tienda destino"
        );
        deferred.reject();
      }
    }

    //else{//TEMPORAL
    //	deferred.resolve();
    //}
    return deferred.promise;
  }
);

var AfterSaveSlipVouCtrl = [
  "ModelEvent",
  function (ModelEvent) {
    var handlerAfter = function ($q, Receiving) {
      var d = $q.defer();
      console.log("Receiving End Save");

      //change the first_name of the customer after it is saved
      //customer.first_name = 'John';

      d.resolve();
      return d.promise;
    };

    ModelEvent.addListener("Receiving", "onAfterSave", handlerAfter);
  },
];
window.angular.module("AfterSaveSlipVouCtrl", AfterSaveSlipVouCtrl);