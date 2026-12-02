//***V.1.0***
//**************************************
//CONTROL PARA POSFLAG

//**************************************

var PosFlagControlCtrl = [
  "$scope",
  "$q",
  "PosFlagControlMain",
  "$window",
  "$stateParams",
  "DocumentPersistedData",
  "ModelService",
  "$state",
  "ShopperDisplay",
  "$http",
  function (
    $scope,
    $q,
    PosFlagControlMain,
    $window,
    $stateParams,
    DocumentPersistedData,
    ModelService,
    $state,
    ShopperDisplay,
    $http,
  ) {
    "use strict";

    $scope.posFlagControl = [];
    $scope.posFlagControl.posFlag1List = [];
    $scope.posFlagControl.posFlag1Label = "";
    $scope.posFlagControl.disable = false;
    $scope.posFlagControl.FiscalDocId = "";
    $scope.posFlagControl.Info1 = "";
    $scope.order_tracking_no = ""; 
	
	//**********************************
    //SETEA LA CANTIDAD MAXIMA DE LINEAS
    //**********************************
	$scope.loadMaxLines = function (){
		var NROLINEASBOLETA = 1;
		var NROLINEASOTROSDOC =1;

    var reqSettings = {
      url: "/api-arpis/Api.php?url= getLineasVenta",
      method: "POST",
      dataType: "json",
      contentType: 'application/json',
      headers: {
          "accept": "application/json; charset=utf-8;",
          "Access-Control-Allow-Origin": "*"
      }
  };

  $http(reqSettings).then(function(response){
      var responseData = response.data;
      var jsonRespuesta = angular.fromJson(responseData);

      console.log(jsonRespuesta);
      console.log("Numero de lineas : ")
      console.log(jsonRespuesta[0].VALOR);

      NROLINEASBOLETA = jsonRespuesta[0].VALOR;
      NROLINEASOTROSDOC = jsonRespuesta[0].VALOR;
      sessionStorage.setItem("PFCONTROL_MAXLINEBOL",NROLINEASBOLETA);
      sessionStorage.setItem("PFCONTROL_MAXLINEOT",NROLINEASOTROSDOC);

  });

/*
		ModelService.get('Customization', { 
                           filter:'name,eq,EniacProxy_SAMCL',
                           cols:'configuration' 
                       }).then(function(config){
                           if (config.length>0)
                           {
                               var FEGeneralConfig = config[0].configuration;
							   var custom = angular.fromJson(FEGeneralConfig);
							   NROLINEASBOLETA = custom.NROLINEASBOLETA;
							   NROLINEASOTROSDOC = custom.NROLINEASOTROSDOC;
							   sessionStorage.setItem("PFCONTROL_MAXLINEBOL",NROLINEASBOLETA);
							   sessionStorage.setItem("PFCONTROL_MAXLINEOT",NROLINEASOTROSDOC);
						   }
						});*/
		
		
	};
	

    //**********************************
    //CARGA VALORES DE POSFLAG DE PRISM
    //**********************************
    $scope.loadPostFlagOptions = function () {
      var d = $q.defer();
      var listPosFlag = JSON.parse(
        sessionStorage.getItem("PFCONTROL_POSFLAG_LIST")
      );
      console.log(listPosFlag.length);
      if (listPosFlag.length == 0) {
        PosFlagControlMain.getPosFlagOptions()
          .then(function (data) {
            if (data.data.length > 0) {
              d.resolve(data.data);
            } else {
              d.reject();
            }
          })
          .catch(function (data) {
            d.reject();
          });
      } else {
        if (listPosFlag.length > 0) {
          d.resolve(listPosFlag);
        } else {
          d.reject();
        }
      }
      return d.promise;
    };

    //********************************************************************
    //EJECUTA CUANDO CAMBIA UNA VALOR DEL POSFLAG SELECCIONADO EN LA LISTA
    //********************************************************************
 $scope.PFlagChange = function(posId) {
  var posValue = $scope.posFlagControl.PosF1;

  // Verificar si receipt_type es 1 y flag_option no empieza con "01"
  if (false/*$scope.$parent.$parent.document.receipt_type == 1 &&
      $scope.posFlagControl.PosF1.flag_option.substring(0, 3) == "102"*/) {
    $scope.posFlagControl.PosF1.flag_option = $scope.posFlagControl.PosF1.flag_option;
    $state.go($state.current, {}, { reload: true });
  } else {
    console.log($scope);
    // Llamar a updatePosFlag para actualizar PosF1
    PosFlagControlMain.updatePosFlag(
      $scope.$parent.$parent.document.sid,
      posId,
      posValue
    );

    // Verificar si flag_option es "01 NC Electrónica" y llamar a lookupReturnDocument
    if ($scope.posFlagControl.PosF1.flag_option == "01 NC Electrónica") {
      //$scope.$parent.$parent.lookupReturnDocument("returnitem");
    }
  }
}

$scope.loadOrdenCompra = function(){
  try{
      ModelService.get('Document',{sid:this.$parent.$parent.document.sid,cols:'*'}).then(function(data){
        var thisDocument= data[0];
        $scope.order_tracking_no = thisDocument.order_tracking_number;
      })
  }catch(err){
    console.log(err);
  }
  
}

$scope.checkEnter = function(event) {
      if (event.which === 13) { // Código 13 = Enter
        $scope.OrdenCompraChange();
      }
    };

    $scope.OrdenCompraChange = function(){

      var valorOrdenTracking = $scope.order_tracking_no;

      // Validación: solo permitir alfanuméricos y máx 24 caracteres
      var isValid = /^[a-zA-Z0-9]{1,24}$/.test(valorOrdenTracking);

      // Si no es válido, guardar valor vacío
      var finalValue = isValid ? valorOrdenTracking : '';

      console.log(finalValue);

      ModelService.get('Document',{sid:this.$parent.$parent.document.sid,cols:'*'}).then(function(data){
			  var thisDocument= data[0];
        thisDocument.order_tracking_number = finalValue;
        console.log(thisDocument);
        thisDocument.save().catch(function(err){
          console.log(err);
        });
		  })
    }

$scope.selectSR = function(){
  //PosFlagControlMain.updatePosFlag($scope.$parent.$parent.document.sid,1,'02 NC Elect. SR')
}

// Watcher para transaction_total_amt
$scope.$watch('$parent.$parent.document.transaction_total_amt', function(newVal, oldVal) {
  console.log("Scope del watch");
  console.log($scope);
  if (newVal >= 0 ) {
    // Si transaction_total_amt es mayor o igual a 0, actualizar a "00 Factura Elect."
    $scope.posFlagControl.PosF1.flag_option = "00 Factura Elect.";
    // También puedes recargar el estado si es necesario
    // $state.go($state.current, {}, { reload: true });
  }else{
    /*if($scope.posFlagControl.PosF1.flag_option == "00 Factura Elect."){
      $scope.posFlagControl.PosF1.flag_option = "01 NC Electrónica";
    }else{
      $scope.posFlagControl.PosF1.flag_option = "02 NC Elect. SR";
    }
	*/
  }
});

    //*****************************
    //POBLA EL COMBOBOX DE POSFLAG
    //*****************************
    $scope.gettPosFlagOptions = function () {
      var d = $q.defer();
      $scope
        .loadPostFlagOptions()
        .then(function (options) {
          console.log(options);
          sessionStorage.setItem(
            "PFCONTROL_POSFLAG_LIST",
            JSON.stringify(options)
          );
          for (var i = 0; i <= options.length - 1; i++) {
            console.log(options[i].flag_no);
            if (options[i].flag_no == 1) {
              $scope.posFlagControl.posFlag1Label = options[i].name;
              $scope.posFlagControl.posFlag1List = [];
              var opciones = options[i].options;
              for (var j = 0; j <= opciones.length - 1; j++) {
                var opcion = opciones[j];

                if (opcion.is_active == true) {
                  $scope.posFlagControl.posFlag1List.push(opcion);
                }
              }
              var posFlag1Select = sessionStorage.getItem(
                "PFCONTROL_POSFGLAG1"
              );
              console.log(posFlag1Select);

              //*****************************
              //BUSCA EL NÚMERO DE DOCUMENTO DE LA BOLETA MANUAL
              //*****************************
              if (posFlag1Select == "39 BOLETA MAN") {
                console.log(
                  "Inicia Búsqueda del Número de documento de Boleta Manual"
                );

                var workstation_name;
                var BoletaManualNo;
                var BoletaManualNo;
                var BMHasta;
                var BMCantidadRestanteModificar;

                //Documentación sobre el ProxyModel docs/#/api/prismApp.common.models.ProxyModel
                ModelService.get("Proxy").then(function (datawk) {
                  workstation_name = datawk[0]["workstation_name"];
                  console.log(datawk[0]);
                  console.log("WorkstationName" + workstation_name);

                  ModelService.get("Proxy", {
                    filter: "workstation_name,eq," + workstation_name,
                    cols: "sid",
                  }).then(function (data) {
                    console.log(data[0]);

                    ModelService.get("ProxyExtension", {
                      proxy_sid: data[0].sid,
                      cols: "*",
                    }).then(function (datas) {
                      console.log(datas[0]);
                      var lisconfiguration = JSON.parse(
                        datas[0]["configuration"]
                      );
                      console.log(lisconfiguration);
                      BoletaManualNo = lisconfiguration.BM;
                      console.log("BoletaManualNo " + BoletaManualNo);
                      BMHasta = lisconfiguration.BMHasta;
                      console.log("BMHasta " + BMHasta);
                      BMCantidadRestanteModificar =
                        lisconfiguration.BMCantidadRestanteNotificar;
                      console.log(
                        "BMCantidadRestanteModificar " +
                          BMCantidadRestanteModificar
                      );

                      var folioNotificar =
                        parseInt(BMHasta) -
                        parseInt(BMCantidadRestanteModificar);

                      if (
                        parseInt(BoletaManualNo) >= parseInt(folioNotificar)
                      ) {
                        alert(
                          "<<Notificación>> El rango límite del número de folios se encuentra próximo. Comunicarse con la Adminitración"
                        );
                      }

                      if (parseInt(BoletaManualNo) > parseInt(BMHasta)) {
                        alert(
                          "<<Notificación>> El número de folio superó el rango límite. No es posible almacenar el documento"
                        );
                      } else {
                        $scope.posFlagControl.FiscalDocId = BoletaManualNo;
                      }
                    });
                  });
                });
              } else {
                $scope.posFlagControl.FiscalDocId = sessionStorage.getItem(
                  "PFCONTROL_FISCALDOCUMENTNUMBER"
                );
              }

              if (
                typeof posFlag1Select == "string" &&
                posFlag1Select.length > 0
              ) {
                console.log(posFlag1Select);
                var index = $scope.posFlagControl.posFlag1List.findIndex(
                  (x) => x.flag_option === posFlag1Select
                );
                console.log(index);
                if (index >= 0) {
                  $scope.posFlagControl.PosF1 =
                    $scope.posFlagControl.posFlag1List[index];
                }
              }
            }
          }
          $scope.posFlagControl.Info1 =
            sessionStorage.getItem("PFCONTROL_INFO1");
          d.resolve();
        })
        .catch(function () {
          $scope.posFlagControl.posFlag1List = [];
          d.resolve();
        });

      return d.promise;
    };

    //**********************************
    //EJECUTA CUANDO ENTRA AL DOCUMENTO
    //**********************************
    //$scope.posFlagControl.FiscalDocId= PosFlagControlMain.GetFiscalDocNumber;
    console.log(DocumentPersistedData.DocumentInformation);
	console.log("Monto Total: ", DocumentPersistedData.DocumentInformation.Tenders.DocTotal);
	$scope.loadMaxLines();
    if (
      typeof DocumentPersistedData.DocumentInformation.EftInvoiceNumber ==
      "number"
    ) {
      var activeDocument = ModelService.fromCache("Document")[0];
      PosFlagControlMain.checkPosFlag(activeDocument.sid);
      if (activeDocument.status == 4 || activeDocument.is_held == true) {
        $scope.posFlagControl.disable = true;
      }
      $scope.$watch(
        PosFlagControlMain.GetSelectedPosFlag1,
        function (change) {
          $scope.gettPosFlagOptions();
        }.bind(this)
      );
      //$scope.posFlagControl.Info1=PosFlagControlMain.getCustomerInfo1(activeDocument.bt_cuid);
      //sessionStorage.setItem('PFCONTROL_INFO1',PosFlagControlMain.getCustomerInfo1(activeDocument.bt_cuid));
    }
  },
];

//*******************************
//LAYOUTCTRL - REGISTRO DE MODULO
//*******************************

var app = window.angular
  .module("prismPluginsEniac.controller.PosFlagControlCtrl", [])
  .controller("PosFlagControlCtrl", PosFlagControlCtrl);
