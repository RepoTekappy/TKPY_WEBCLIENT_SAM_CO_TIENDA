/*
This directive allows us to pass a function in on an enter key to do what we want.
 */
angular.module("prismApp").directive('dlEnterKey', function () {
    return function (scope, element, attrs) {

        element.bind("keydown keypress", function (event) {
            var keyCode = event.which || event.keyCode;

            // If enter key is pressed
           if (keyCode === 13) {
                scope.$apply(function () {
                    // Evaluate the expression
                    scope.$eval(attrs.dlEnterKey);
                });

                event.preventDefault();
            }
			
        });
    };
});


function obtenerPoNo(docNo){
    ModelService.get('Document', {sid:docNo.sid}).then(function(data){
        console.log(data[0].customer_po_number);
    })
}

function funcionCambioAplicaRetencion() {
    const select = document.getElementById('AplicaRetencion');
    const divRetencion = document.getElementById('retenedorDiv');

    if (select.value === 'S') {
        divRetencion.style.display = 'block'; // Mostrar el div
    } else {
        divRetencion.style.display = 'none'; // Ocultar el div
    }
}

/* FUNCIONES PARA INTEGRACION CON GOOGLE (ARPIS)*/
function cargaAutocompleteDirecciones(arpis_dir_google){
	console.log("estoy en la funcion cargaAutocompleteDirecciones con el valor " + arpis_dir_google);
	arpis_utiliza_api_dir_google = arpis_dir_google;

	if(arpis_utiliza_api_dir_google ){ 
		console.log("mostrando api google");
		$('#direccion').attr('readonly', true);
		$('#comuna').attr('readonly', true);
		$('#ciudad').attr('readonly', true);
	  
	}else{ 
		$(".buscardir").hide();
		$('#direccion').attr('readonly', false);
		$('#comuna').attr('readonly', false);
		$('#ciudad').attr('readonly', false);
	}
	console.log("cargando autocomplete");
	// Cree el objeto de autocompletado, restringiendo la búsqueda
	  autocomplete = new google.maps.places.Autocomplete(
		 (document.getElementById('dir_autocomplete')),
		  { types: ['geocode']
			,componentRestrictions: {country: "co"}
			});
	// Cuando el usuario selecciona una dirección en el menú desplegable
		console.log("agregando listener");
	  google.maps.event.addListener(autocomplete, 'place_changed', function() {
		fillInAddress();
	  });

}


function fillInAddress() {
    var place = autocomplete.getPlace();
    
    console.log("Detalles del lugar:", place);
    
    document.getElementById('direccion').value = place.formatted_address;
    document.getElementById('comuna').value = ''; // Cambio de comuna a municipio
    document.getElementById('ciudad').value = '';
    
    // Recibe cada componente de la dirección de los lugares más detalles
    // y llena el campo correspondiente en el formulario.
    var dir_numero = "";
    var dir_calle = "";
    var codigo_postal = ""; // Variable para almacenar el código postal
    for (var i = 0; i < place.address_components.length; i++) {
        var addressType = place.address_components[i].types[0];
        if (componentForm[addressType]) {
        var val = place.address_components[i][componentForm[addressType]];

        switch (addressType) {
            case 'street_number':
            dir_numero = val;
            break;
            case 'route':
            dir_calle = val;
            break;
            case 'locality': // Cambio de comuna a municipio
            document.getElementById('ciudad').value = val;
            break;
            case 'administrative_area_level_1': // Ciudad
            document.getElementById('comuna').value = val;
            break;
            default:
            // code block
        }
        }
    }
    var direccion_completa = dir_numero && dir_calle ? (dir_calle + " " + dir_numero) : 'No Ingresado'
    document.getElementById('direccion').value = direccion_completa;
}
/* END FUNCIONES PARA INTEGRACION CON GOOGLE (ARPIS)*/

function funcionCambioTipoDocumento()
{
	console.log("cambie tipo documento");
	
}	

function funcionCambioTipoCliente()
{
    var tipo = angular.element('#itemPosFlag1')[0].value;
    console.log(tipo);
    var selectElement = document.getElementById("TipoCliente");
    var selectedOption = selectElement.options[selectElement.selectedIndex].value;
    var selectElementTipoDOc = document.getElementById("itemPosFlag1");
    var selectedOptionTipoDOc = selectElementTipoDOc.options[selectElementTipoDOc.selectedIndex].value;
    selectedOptionTipoDOc = selectedOptionTipoDOc.substring(0,2);
    
    let asterisk = document.querySelectorAll('.asterisk');
    //var GiroLabel =document.getElementById("GiroLabel");

    var inputdireccion = document.getElementById("direccion");
    var inputcomuna = document.getElementById("comuna");
    var inputciudad = document.getElementById("ciudad");
    //  var inputnotas = document.getElementById("notas");
    
    if (selectedOption == 'E') {
        asterisk.forEach(function(elemento) {
            elemento.style.display = 'inline';
        });
    } else {
        // Cuando el tipo de cliente es Persona Natural ('PN')
        asterisk.forEach(function(elemento) {
            elemento.style.display = 'none';
        });
    }

    if ((selectedOption=='E'))
    {
        if(selectedOption=='E'){
                
        //    document.getElementById('notas').value='';
            document.getElementById('apellido').value=' ';
            var contenidoHTML = "Razon Social";
            var div = document.getElementById("div_nombre");
            div.innerHTML = contenidoHTML;
            var div2 = document.getElementById("div_apellido_label");
            div2.style.display = "none";
            var div3 = document.getElementById("div_apellido_field");
            div3.style.display = "none";
        //	asterisk.style.display = "inline";
            
            
        }else{
            
            //document.getElementById('notas').value='Persona Natural';
            document.getElementById('apellido').value='';
                var contenidoHTML = "Nombre";
                var div = document.getElementById("div_nombre");
                div.innerHTML = contenidoHTML;
                var div2 = document.getElementById("div_apellido_label");
                div2.style.display = "inline";
                var div3 = document.getElementById("div_apellido_field");
                div3.style.display = "inline";
                //asterisk.style.display = "none"; // Oculta el contenedor
                
        }		
    

    }
    else{
            if(selectedOption=='PN'){
                //document.getElementById('notas').value='Persona Natural';
                document.getElementById('apellido').value='';
                var contenidoHTML = "Nombre";
                var div = document.getElementById("div_nombre");
                div.innerHTML = contenidoHTML;
                var div2 = document.getElementById("div_apellido_label");
                div2.style.display = "inline";
                var div3 = document.getElementById("div_apellido_field");
                div3.style.display = "inline";
                //asterisk.style.display = "none"; // Oculta el contenedor
                
            }else{
                var contenidoHTML = "Razon Social";
                document.getElementById('apellido').value='';
                var div = document.getElementById("div_nombre");
                div.innerHTML = contenidoHTML;
                var div2 = document.getElementById("div_apellido_label");
                div2.style.display = "none";
                var div3 = document.getElementById("div_apellido_field");
                div3.style.display = "none";
                //asterisk.style.display = "inline"; // Muestra el contenedor
                
            }	
            
    
    }
}


function formatearCedula(cedula, tipo) {

    if(tipo == "DNI"){
        // Eliminar cualquier carácter que no sea número
        cedula = cedula.replace(/[^\d]/g, '');

        // Verificar que la cédula tenga 10 dígitos o menos
        if (cedula.length < 7 ||cedula.length > 12) {
            return "";
        }else{
            return cedula;
		}
    }else if(tipo == "NIT"){
        cedula = cedula.replace(/\D/g, "");

        // Validar longitud debe tener 9 digitos
        if(cedula.length < 7 || cedula.length > 15) {
            return "";
        }

        // Insertar el guion antes del último dígito (dígito de verificación)
       // cedula = cedula.slice(0, -1) + "-" + cedula.slice(-1);

        return cedula;

    }else{
        cedula = cedula.replace(/[^a-zA-Z0-9]/g , "")
        return cedula;
    }
    
}

function validarCedula(cedula, tipo){
    return true;
    // Elimina puntos o guiones
    cedula = cedula.replace(/[^\d]/g, '');
    console.log(cedula);

    // Verifica que tenga 8 dígitos
    if (cedula.length !== 8) {
        return false;
    }

    // Separar número base y dígito verificador
    const numeroBase = cedula.slice(0, 7);
    const digitoVerificador = parseInt(cedula.slice(7, 8), 10);

    // Coeficientes para la multiplicación
    const coeficientes = [2, 9, 8, 7, 6, 3, 4];

    // Calcular la suma de los productos
    let suma = 0;
    for (let i = 0; i < numeroBase.length; i++) {
        suma += parseInt(numeroBase[i], 10) * coeficientes[i];
    }

    // Obtener el residuo de la suma módulo 10
    const residuo = suma % 10;
    const digitoCalculado = residuo === 0 ? 0 : 10 - residuo;

    // Comparar el dígito verificador calculado con el dígito ingresado
    return digitoVerificador === digitoCalculado;

}

prismApp.controller("ValidarClienteCtrl", ["$http", "$scope", "$window", "$q", "DocumentPersistedData", "ExternalDataService", "ModelService", "$state", "$stateParams", "$timeout", "$log", "NotificationService", "PrismUtilities", "prismSessionInfo", "$rootScope","Toast", "ModalSolicitudCoordenadasService", "alertService", function ($http, $scope, $window, $q, DocumentPersistedData, ExternalDataService, ModelService, $state, $stateParams, $timeout, $log, NotificationService, PrismUtilities, o, e, Toast, ModalSolicitudCoordenadasService, alertService) {
var deferred = $q.defer();

    $scope.aplicaRetencion = "";

    $scope.checkRetencionConfig = function (){
        var reqSettings = {
            url: "/api-arpis/Api.php?url=getConfiguracion",
            method: "POST",
            dataType: "json",
            contentType: 'application/json',
            params: {
                "opc": "ACTIVAR_RETENCION",
            },
            headers: {
                "accept": "application/json; charset=utf-8;",
                "Access-Control-Allow-Origin": "*"
            }
        };
        $http(reqSettings).then(function (response) {
            try{
                var respuesta = response.data[0].ACTIVO;
                var divRetencion = document.getElementById('divRetencionesMain');
                if(respuesta == 1){
                    divRetencion.style.display = 'block'; // Mostrar el div
                }else{
                    divRetencion.style.display = 'none'; // Ocultar el div
                }
            }catch(err)
            {
                realizarDevolucion();
            }
        });
    };

    $scope.clienteGenerico = function (){
        $scope.form.searchFilter = "2222222222";
        
        var monto = $scope.document.transaction_total_amt;
        if(monto >= 500000){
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
                            bodyText1: 'Las coordenadas ingresadas no son validas (Monto mayor a $500000).',
                            bodyText2: ''
                        };
                        $(".modal").remove();
                        $(".modal-backdrop").remove();
                        setTimeout(function () { waitingDialog.hide(); }, 0);
                        alertService.showModal({}, modalOptions)
                        
                    }else{	
                        if(result == 'No'){
                            return null;
                        }else{
                            var reqUploadSettings = {
                                        url: "/api-arpis/Api.php?url=getCoordenadas",
                                        method: "POST",
                                        dataType: "json",
                                        contentType: 'application/json',
                                        params: {
                                            "json": result,
                                            "tienda": 4,
                                            "opcion": "PAGO",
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
                                    alertService.showModal({}, modalOptions555);
                                }else{
                                    if(respuesta[0].ESTADO == "0"){
                                        var modalOptions555 = {
                                        closeButtonText: 'Cerrar',
                                        headerText: 'Error',
                                        bodyText1: 'Las coordenadas ingresadas no son validas',
                                        bodyText2: ''
                                        };
                                        setTimeout(function () { waitingDialog.hide(); }, 0);
                                        alertService.showModal({}, modalOptions555);
                                    }else{
                                        $scope.buildQueryVC();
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
                                alertService.showModal({}, modalOptions555);
                            
                            });
                            
                        }	
                    }
                }
            );

        }else{
            $scope.buildQueryVC();
        } 
    }

    $scope.$watch('searchType', function(newValue) {
        var clienteDef = document.getElementById("TipoCliente");
        clienteDef.options.selectedIndex = 0;
        var strSearchType = $scope.searchType;
    
        if(strSearchType == "udf1string"){
            clienteDef.options.selectedIndex = 1;
        }else{
            clienteDef.options.selectedIndex = 0;
        }
    });

    $scope.$watch('direccionModel', function () {    
        const dirInput = document.getElementById("dir_autocomplete");
        const ciuInput = document.getElementById("ciudad");
        
        if (dirInput.value.trim() !== "" && ciuInput.value.trim() === "") {
            $('#ciudad').attr('readonly', false);
        } else {
            $('#ciudad').attr('readonly', true);
        }
        
    });

    $scope.buildQueryVC = function ($event) {
        console.log("este es el scope searchtype");
        console.log($scope.searchType);
        console.log("este es el scope");
        console.log($scope);
        var clienteDef = document.getElementById("TipoCliente");
        clienteDef.options.selectedIndex = 0;
        var strSearchType = $scope.searchType;
        var strDocumentIdClient = $scope.form.searchFilter;
    
        if(strSearchType == "udf1string"){
            clienteDef.options.selectedIndex = 1;
        }else{
            clienteDef.options.selectedIndex = 0;
        }
    
        funcionCambioTipoCliente();
    

        
        var palabras = strDocumentIdClient.split(" ");
        var filter ='';
        if (strSearchType == 'fullname'){
            funcionCambioTipoCliente();
            filter = 'first_name,lk,' + palabras[0] + '*';
        }
        
        else
        {
            //strDocumentIdClient= formatearCedula(strDocumentIdClient);
        // document.getElementById('notas').value='Persona Natural';
            funcionCambioTipoCliente();

            if ((strDocumentIdClient.indexOf('-')==-1) && (strDocumentIdClient.length>1))

                $scope.$parent.form.searchFilter=strDocumentIdClient;

                filter = '(info1,lk,' + strDocumentIdClient + '*)&((sbsno,eq,2)OR(sharetype,eq,1))AND(custtype,eq,0)AND(active,eq,true)';
        }

        document.getElementById("dir_autocomplete").value = "";
        
        ModelService.get('Customer', {
            filter: filter
        })
        .then(function (customers) {
            console.log("customers");
            console.log(customers);
            $scope.customers = customers;
            if (customers.length > 0) {
                if (strDocumentIdClient.length>0)
                    if (strDocumentIdClient.substring(strDocumentIdClient.length-1)!='*')
                        $scope.form.searchFilter=strDocumentIdClient + '*';
                formDialog.closeForm('ValidarClienteForm');
                        $scope.buildQuery($event);
            } else {
                $scope.form.searchFilter.disable = true;
                formDialog.setDocumentId(strDocumentIdClient);
                formDialog.openForm('ValidarClienteForm');

                if(strSearchType != 'fullname'){
                    formDialog.setDocumentId(strDocumentIdClient);
                    document.getElementById("nombre1").value = ""
                }else{
                
                    formDialog.setDocumentId("");
                    document.getElementById("nombre1").value = strDocumentIdClient;
                }
                
                
                /*VERIFICACION para datos locales cuando se utilizan muchas tiendas apuntando a un solo webclient ARPIS*/
                var arpis_dataConfiguracion;
                var arpis_dir_google_local = arpis_dir_google;
                ModelService.get('Proxy').then(function(datawk){
                        workstation_name= datawk[0]['workstation_name'];
                        ModelService.get('Proxy',{filter:'workstation_name,eq,'+ workstation_name,cols:'sid'}).then(function(data){
                            ModelService.get('ProxyExtension',{proxy_sid:data[0].sid,cols:'*'}).then(function(datas){
                                if(datas[0] === undefined || datas[0] === "undefined" || datas[0] === "" ){
                                    arpis_dir_google_local = arpis_dir_google;
                                    cargaAutocompleteDirecciones(arpis_dir_google_local);
                                }else{
                                    vyv_dataConfiguracion = datas[0]['configuration'];
                                    if(vyv_dataConfiguracion === undefined || vyv_dataConfiguracion === "undefined" || vyv_dataConfiguracion === "" ){
                                        arpis_dir_google_local = arpis_dir_google;	
                                        cargaAutocompleteDirecciones(arpis_dir_google_local);
                                    }else{
                                        var lisconfiguration = JSON.parse(datas[0]['configuration']);
                                        try{
                                            var vyv_utiliza_api_google_proxy = lisconfiguration.UtilizaApiGoogle;
                                            if(vyv_utiliza_api_google_proxy == undefined || vyv_utiliza_api_google_proxy == "undefined" || vyv_utiliza_api_google_proxy === undefined || vyv_utiliza_api_google_proxy === "undefined" || vyv_utiliza_api_google_proxy === "" ){
                                                arpis_dir_google_local = arpis_dir_google;
                                                cargaAutocompleteDirecciones(arpis_dir_google_local);									
                                            }else{	
                                                if(vyv_utiliza_api_google_proxy == "NO"){
                                                    arpis_dir_google_local = false;
                                                    cargaAutocompleteDirecciones(arpis_dir_google_local);
                                                }else{
                                                    arpis_dir_google_local = true;
                                                    cargaAutocompleteDirecciones(arpis_dir_google_local);
                                                }
                                            }
                                        } catch (error) {
                                            arpis_dir_google_local = true;
                                            cargaAutocompleteDirecciones(arpis_dir_google_local);
                                        }		
                                    }	
                                }	
                            })			
                        })	
                }, function (error) {		
                    console.log("error " + error);
                });					
                console.log("termine llamado al proxy");
                
                
                
                document.getElementById('nombre1').focus();
                /*END VERIFICACION para datos locales cuando se utilizan muchas tiendas apuntando a un solo webclient ARPIS*/
                
                
            }
        });

        deferred.resolve();
        
            
        
    };

    $scope.quickCustomer = function ($event) {
	//$scope.form.searchFilter.disable = true;
        formDialog.setDocumentId(formatearCedula(strDocumentIdClient));
        formDialog.openForm('ValidarClienteForm');
		console.log("en quick customer");
        deferred.resolve();
    };

    $scope.GuardarCliente = function ($event) {

        var selectElement = document.getElementById("TipoCliente");
        var selectedOption = selectElement.options[selectElement.selectedIndex].value;

        document.getElementById("info1").removeAttribute("required");
        document.getElementById("correo");

        var selectElementTipoDOc = document.getElementById("itemPosFlag1");

        var nomb = document.getElementById('nombre1').value;
        var apel = document.getElementById('apellido').value;
        var cedu = document.getElementById('info1').value.toUpperCase();
       // var notas = document.getElementById('notas').value;
        var direc = document.getElementById('direccion').value
        var comuna = document.getElementById('comuna').value;
	    var ciudad = document.getElementById('ciudad').value;
        var correo = document.getElementById("correo").value;
        var telefono = document.getElementById("telefono").value;
        var inputdireccion = document.getElementById("direccion");
        var inputcomuna = document.getElementById("comuna");
        var inputciudad = document.getElementById("ciudad");
      //  var inputnotas = document.getElementById("notas");

        var selectElementTipoCliente = document.getElementById("TipoCliente");
        var selectedOptionTipoCliente = selectElementTipoCliente.options[selectElementTipoCliente.selectedIndex].value;
	

        //var ddlSexo = document.getElementById("sexo");
        //var selectedValueSexo = ddlSexo.options[ddlSexo.selectedIndex].value;
        //var ddlTipoCliente = document.getElementById("tipoCliente");
        //var selectedValueTipoCliente = ddlTipoCliente.options[ddlTipoCliente.selectedIndex].value;
        var msgValidation = "El (los) siguiente(s) campo(s) es(son) requerido(s): ";
        var msgValidationTipoIdentidad = ". \nEl campo RFC debe contener solo ";
        var blnTodoOk = true;

        if (nomb == "") {
            msgValidation += "\n * Nombre";
            blnTodoOk = false;
        }
        if (apel == "") {
            msgValidation += "\n * Apellido";
            blnTodoOk = false;
        }

        if (correo == "") {
            msgValidation += "\n * Correo";
            blnTodoOk = false;
        }
		

        var tipo = angular.element('#itemPosFlag1')[0].value;
        

		if ((direc == "") && ((document.getElementById("TipoCliente").value != "PN"))) {
            msgValidation += "\n * Direccion";
            blnTodoOk = false;
        }

		if ((comuna == "") && ((document.getElementById("TipoCliente").value != "PN"))) {
				msgValidation += "\n * Departamento";
				blnTodoOk = false;
			}

            
		if ((ciudad == "") && ((document.getElementById("TipoCliente").value != "PN"))){
				msgValidation += "\n * Ciudad";
				blnTodoOk = false;
			}
							

		/*if ((notas == "") && ((document.getElementById("TipoCliente").value != "PN"))){
				msgValidation += "\n * Giro";
				blnTodoOk = false;
			}*/

        if ((telefono == "") && ((document.getElementById("TipoCliente").value != "PN"))){
            msgValidation += "\n * Telefono";
            blnTodoOk = false;
        }

		if (direc.length > 40) {
            msgValidation += ". \nEl campo Direccion no puede ser mayor a 40 caracteres. ";
                blnTodoOk = false;
         }	


        var strSearchType = $scope.searchType;
		
        if(strSearchType == "udf1string"){
            info1.value =  formatearCedula(info1.value, 'NIT');
            cedula = validarCedula(info1.value, 'NIT');
        }else if(strSearchType == "udf2string"){
            info1.value =  formatearCedula(info1.value, 'PASS');
            cedula = validarCedula(info1.value, 'PASS');
        }else{
            info1.value = formatearCedula(info1.value, 'DNI');
            cedula = validarCedula(info1.value, 'DNI');
        }
        cedu = info1.value;

        if(!cedula || cedu == ""){
            msgValidation += ". \nFormato de Núm Doc. incorrecto";
            blnTodoOk = false;
        }


        if (blnTodoOk) msgValidation = "";

        var regexMail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        
             
       
        if(document.getElementById('correo').value.length != 0){

            if (!regexMail.test(document.getElementById('correo').value)) {
                msgValidation += "\n Formato de correo inválido.";
                blnTodoOk = false;
            }
        }
        if(blnTodoOk){
            function checkIfEmailExists() {
                return new Promise((resolve, reject) => {
                    var blnTodoOK = true;
        
                    var reqSettings = {
                        url: "/api-arpis/Api.php?url=getEmailsExistentes",
                        method: "GET",
                        dataType: "json",
                        contentType: 'application/json',
                        params: {
                            "email": document.getElementById("correo").value ,
                        },
                        headers: {
                            "accept": "application/json; charset=utf-8;",
                            "Access-Control-Allow-Origin": "*"
                        }
                    };
                    $http(reqSettings).then(function (response) {
                        try{
                            var payment = angular.fromJson(response.data);
                            console.log(response);
                            console.log(response.data);
                            var jsonRespuesta = angular.fromJson(payment[0]);
                            
                            var cust_sid = jsonRespuesta['CUST_SID'];
                            console.log("Cust_sid" + cust_sid);
                            blnTodoOK = false;
                            resolve(blnTodoOK);
                            
                            
                        }catch(err){
                            
                            console.log(err);
                            resolve(blnTodoOK);
                        }
                        
                       
                    }).catch(reject);
                });
            }

            checkIfEmailExists().then(blnTodoOk =>{
                console.log( "check todo ok " + blnTodoOk);
                if (blnTodoOk) {
                    //Validar si el customerID ya existe en PRISM
                    
                    var customer = ModelService.create('Customer');

                    console.log(customer);
                    customer.first_name = nomb;
                    customer.last_name = apel;
                    if(cedu == ""){
                        customer.info1 = "XAXX010101000";
                    }else{
                        customer.info1 = cedu;
                    }

                    if(strSearchType == "info1"){
                        customer.info2 = "1";
                    }else if(strSearchType == "udf1string"){
                        customer.udffield01 = cedu;
                        customer.info2 = "2";
                    }else{
                        customer.udffield02 = cedu;
                        customer.info2 = "3";
                    }


                    //customer.info2 = selectedOptionTipoCliente;

                    $scope.form.searchFilter = document.getElementById('info1').value;

                    document.getElementById('info1').value=cedu;

                    const checkboxes = document.querySelectorAll('input[name="AgenteRetenedor[]"]:checked');
                    const aplicaRetencion = document.getElementById("AplicaRetencion").value;
                    const regimenFiscal = document.getElementById("RegimenFiscal").value;
  
                    // Crear una lista de los valores seleccionados

                    const selectedValuesString = Array.from(checkboxes)
                                    .map(checkbox => checkbox.value)
                                    .join('|');
                  
                    customer.udffield03 = selectedValuesString;
                    customer.udffield04 = aplicaRetencion;
                    customer.udffield05 = regimenFiscal;
                    
                    /*
                    $scope.info1Value=cedu;
                    $scope.$parent.form.searchFilter=cedu;*/
        
        
                    if(info1.value.length != 0 && info1.value != "XAXX010101000"){
                        filter = 'info1,eq,' + customer.info1;
                    }else{
                        filter = 'info1,eq,' + "9999999";
                    }
        
                    //Validar si el customerID ya existe en PRISM
                    ModelService.get('Customer', {
                        filter: filter
                    })
                    .then(function (customers) {
                        if (customers.length>0 && info1.value.length != 0)
                        {
                            NotificationService.addAlert("No se puede crear el cliente porque ya este ID existe con otro Cliente", '1185');
                            
                        }
                        else//crea el usuario
                        {
                            //if (notas != "")
                            //    customer.Notes = notas;
                            //else
                            //    customer.Notes='Persona Natural';
                            try{

                                $http.get("/api-arpis/Api.php?url=getTypeSids", {
                                    headers: {
                                        "accept": "application/json",
                                        "auth-session": sessionStorage.getItem("PRISMAUTH")
                                    }
                                }).then(function (responseSid) {
                                    console.log("response Sid");
                                    console.log(responseSid);
                                    var responseData = responseSid.data;
                                    console.log("Data");
                                    console.log(responseData)
			                        var jsonSids = angular.fromJson(responseData[0]);
                                    console.log(jsonSids);
                                    try{
                                        var queryAdrSid = jsonSids['ADRTYPESID'];
                                        var queryEmlSid = jsonSids['EMLTYPESID'];
                                        var queryPhnSid = jsonSids['PHNTYPESID'];
                                    }catch(err){
                                        var queryAdrSid = "1";
                                        var queryEmlSid = "1";
                                        var queryPhnSid = "!";
                                    }
                                    /*
                                    var queryAdrSid = jsonSids['ADRTYPESID'];
                                    var queryEmlSid = jsonSids['EMLTYPESID'];
                                    var queryPhnSid = jsonSids['PHNTYPESID'];*/

                                    var blnnewAdd = false;
                                    var blnnewEml = false;
                                    var blnnewPhn = false;
                                    var blnnewPhnO = false;
                                    var tflag = 0;
                        
                                    var newAdd = ModelService.create('Address');
                                    newAdd.field = document.getElementById('direccion').value;
                                    console.log("Direccion : " + newAdd.field);
                        
                                    var addType = null;
                                    if (newAdd.field != "") {
                                        blnnewAdd = true;
                                        tflag++;
                                        ModelService.get("Addresstype", {
                                            cols: "sid,type_name",
                                            filter: "subsidiary_sid,eq," + o.get().subsidiarysid,
                                            sort: "type_name,ASC"
                                        }).then(function (t) {
                                            addType = t;
                                        });
                                        newAdd.Address_Line_1 = newAdd.field;
                                        //var comuna = document.getElementById('comuna').value;
                                        //var ciudad = document.getElementById('ciudad').value;
                                        if (comuna != "")
                                            newAdd.Address_Line_2 = comuna;
                                        if (ciudad != "")
                                            newAdd.Address_Line_3 = ciudad;
                                        newAdd.Country_Code="URU";
                                        //if (selectedValueSexo != "")
                                        //   newAdd.Address_Line_4 = selectedValueSexo;
                                        //if (selectedValueTipoCliente != "")
                                        //    newAdd.Address_Line_5 = selectedValueTipoCliente;
                                        newAdd.Primary_Flag = true;
                                        newAdd.active = true;
                                    }
                        
                                    var newEml = ModelService.create('Email');
                                    newEml.field = document.getElementById('correo').value;
                        
                                    var emlType = null;
                                    if (newEml.field != "") {
                                        blnnewEml = true;
                                        tflag++;
                                        ModelService.get("Emailtype", {
                                            cols: "sid,email_type",
                                            filter: "sbs_sid,eq," + o.get().subsidiarysid,
                                            sort: "email_type,asc"
                                        }).then(function (t) {
                                            emlType = t;
                                        });
                                        newEml.Email_Address = newEml.field;
                                        newEml.Primary_Flag = true;
                                        console.log("aqui esta el email type " + emlType);
                        
                                    }
                        
                                    var newPhn = ModelService.create('Phone');
                                    newPhn.field = document.getElementById('telefono').value;
        
                                    var phnType = null;
                                    if ((newPhn.field != "")) {
                                        blnnewPhn = true;
                                        tflag++;
                                        ModelService.get("Phonetype", {
                                            cols: "sid,phone_type",
                                            filter: "sbs_sid,eq," + o.get().subsidiarysid,
                                            sort: "phone_type,asc"
                                        }).then(function (t) {
                                            phnType = t;
                                        });
                                        if (newPhn.field != "") {
                                        newPhn.Phone_No = newPhn.field;
                                        newPhn.Primary_Flag = true;
                                        }
                                    }
                        
                                    var nflag = 0;
                                    var cust_sid = "";
                                    var promise = customer.insert().then(function (data) {
                                        cust_sid = customer.sid;
    
                                        if (blnnewEml) {
                                            console.log("QUERY SID");
                                            console.log(queryEmlSid);
                                            /*if(emlType){
                                                newEml.Email_type_SID = PrismUtilities.responseParser(emlType)[0].sid;
                                            }else{*/
                                                newEml.Email_type_SID = queryEmlSid;
                                                /*
                                                if(info1.value.length > 0){
                                                    newEml.Email_type_SID = queryEmlSid;
                                                    //console.log("con rfc")
                                                }else{
                                                    //console.log("solo mail");
                                                    newEml.Email_type_SID = "701760141000160124";
                                                    
                                                }*/
                                                
                                                
                                            //}
                                            console.log(newEml.Email_type_SID);
                                            
                                                customer.addEmail(newEml);
                                                nflag = 3;
                                            
                                        }
    
                                        if (blnnewAdd) {
                                            /*if(addType.keys(addType))
                                                newAdd.Address_Type_SID = PrismUtilities.responseParser(addType)[0].sid;
                                            }else{*//*
                                                console.log("tipo de addres :");
                                                //console.log( PrismUtilities.responseParser(addType)[0].sid);
                                                newAdd.Address_Type_SID = "709359109000185471";
                                                if(newAdd.Address_Type_SID){
                                                    console.log("Sid address valido");
                                                    try{
                                                        customer.addAddress(newAdd);
                                                    }catch(err){
                                                        console.log("este es el error : " + err)
                                                    }
                                                    
                                                }*/
                                                //newAdd.Address_Type_SID = queryAdrSid;
                                            //}
                                            newAdd.Address_Type_SID = queryAdrSid;
                                            customer.addAddress(newAdd);
                                
                                            nflag = 1;
                                        }
                                        if (blnnewPhn) {
                                            /*
                                            if(phnType){
                                                newPhn.Phone_Type_SID = PrismUtilities.responseParser(phnType)[0].sid;
                                            }else{*/
                                                newPhn.Phone_Type_SID = queryPhnSid;
                        
                                            //}
                                            
                                            
                                                //customer.addPhone(newPhn);
                                                nflag = 2;
                                
                                        }
                                        

                                        promise.then(function () {

											if (tflag > 1) {
												ModelService.get('Customer', {
													sid: cust_sid
												}).then(function (data) {
													var newCust = data[0];
													if (blnnewPhn && (nflag == 2)) {
														newCust.addPhone(newPhn).then(function(data){
                                                            console.log("respuesta de agregar el phone : ");
                                                            console.log(data);
                                                        });
														nflag = 2;
													} else {
														if (blnnewEml && (nflag != 3)) {
															newCust.addEmail(newEml);
															nflag = 3;
														} 
													}
												});
												if (tflag > 2) {
													ModelService.get('Customer', {
														sid: cust_sid
													}).then(function (data) {
														var newCust = data[0];
														if (blnnewEml && (nflag != 3)) {
														newCust.addEmail(newEml);
														nflag = 3;
														}
													});
												}
											}
											
											document.getElementById('nombre1').value = "";
											document.getElementById('apellido').value = "";
											document.getElementById('direccion').value = "";
											document.getElementById('ciudad').value = "";
											document.getElementById('comuna').value = "";
											document.getElementById('correo').value = "";
											document.getElementById('telefono').value = "";
											//ddlSexo.selectedIndex = 0;
											//ddlTipoCliente.selectedIndex = 0;
										})
                                    },1500);
                                    
                                    formDialog.closeForm('ValidarClienteForm');
                                    deferred.resolve();

                                    $timeout(function() {
                                        $scope.buildQueryVC();
                                      }, 500);
                                    
                                });


                                
                            }catch(error){
                                NotificationService.addAlert("Error al ingresar información de contacto", '1185');
                            }
                        }
                        
                    });
        
                    
        
                } else {
                    NotificationService.addAlert("Correo ingresado ya se encuentra registrado con otro cliente", '1185');
                }
            });
        }else {
            NotificationService.addAlert(msgValidation, '1185');
        }

        
    };


    $scope.FormatearInfo1 = function($event){
        var RFC_Ori = $scope.field.service.active.info1;
		var RFC = $scope.field.service.active.info1;

        var info2 = $scope.field.service.active.info2;

        if(info2 == "1"){
            RFC= formatearCedula(RFC, 'DNI');
        }else if(info2 == "2"){
            RFC= formatearCedula(RFC, 'NIT');
        }else{
            RFC= formatearCedula(RFC, 'PASS');
        }

        
        var blnTodoOk=true;
        var msgValidation="";

        var cedula;

        if(RFC == ""){
            msgValidation += ". \nFormato de DNI incorrecto";
            blnTodoOk = false;
        }
            
        if (blnTodoOk==false)
        {
            var element = document.getElementById('info1');
            element.focus();
            //RFC = RFC_Ori;
            //$scope.field.service.active.info1=formatearCedula(RFC, 'CI');
            //document.getElementById('info1').value=formatearCedula(RFC, 'CI');
            Toast.Error('Validacion Cliente',msgValidation);
            blnTodoOk = true;
        }
        
        //if ((RFC.indexOf('-')==-1) && (RFC.length>1))
        //$scope.field.service.active.info1=formatearCedula(RFC, 'CI');
		//document.getElementById('info1').value=formatearCedula(RFC, 'CI');
		return false;
    }

    $scope.cambiarDNI = function(){
        var info2 = $scope.field.service.active.info2;
    
        if(info2 == "2"){        
            document.getElementById("info1Label2").textContent = 'NIT';
        }else if(info2 == "3"){
            document.getElementById("info1Label2").textContent = 'Pasaporte';
        }else{
            document.getElementById("info1Label2").textContent = 'DNI';
        }
    }

    $scope.ValidarInfo2 = function($event){
        var info2 = $scope.field.service.active.info2;
        
        /*
        if ((info2!="PN") && (info2!="E"))
        {
            var element = document.getElementById('info2');
            element.focus();
            Toast.Error('Validacion Cliente',"Por favor complete el campo Tipo Cliente con los siguientes valores PN para personas naturales o E para Empresas");
        }*/
                

    }

    $scope.sinRetenciones = function(){
        var opc = $scope.field.service.active.udf4string;

        if(opc == "N"){
            $scope.field.service.active.udf3string = "";
        }
    }

    $scope.cargarRetenciones = function(){
        console.log($scope.field.service.active);

        var opciones = $scope.field.service.active.udf3string;
        try{
            // Dividir el string en un array
            var seleccionados = opciones.split('|');

            // Setear los valores iniciales en los checkboxes
            $scope.retenedor02 = seleccionados.includes("02");
            $scope.retenedor03 = seleccionados.includes("03");
            $scope.retenedor04 = seleccionados.includes("04");
        }catch(err){
            console.log("sin opciones de retención");
        }
        
    }

    $scope.retencionChange = function(valor, checked){
        var opciones = $scope.field.service.active.udf3string || "";
        var seleccionados = opciones.split('|').filter(Boolean); // Filtrar valores vacíos

        if (checked) {
            // Agregar el valor si está seleccionado
            if (!seleccionados.includes(valor)) {
                seleccionados.push(valor);
            }
        } else {
            // Eliminar el valor si está deseleccionado
            seleccionados = seleccionados.filter(item => item !== valor);
        }

        // Actualizar el string
        $scope.field.service.active.udf3string = seleccionados.join('|');
        console.log("String actualizado:", $scope.field.service.active.udf3string);

    }
	
	

    
    // TEKAPPY 15-12-2026: canal de venta y notas de la VENTA ORIGINAL (solo devoluciones).
    // Consulta api-arpis getDatosVentaOriginal (SELECT por REF_SALE_SID). Se usa en simple-transactions-detailblock-partial.htm
    $scope.tkpVentaOriginal = { clave: null, cargando: false, encontrado: false, canal: '', notas: '' };
    $scope.$watch(function () {
        var d = $scope.document;
        if (!d || !d.sid || !(d.return_qty || d.has_return)) { return null; }
        return d.sid + '|' + (d.ref_sale_sid || '');
    }, function (clave) {
        if (!clave || $scope.tkpVentaOriginal.clave === clave) { return; }
        var sid = clave.split('|')[0];
        $scope.tkpVentaOriginal = { clave: clave, cargando: true, encontrado: false, canal: '', notas: '' };
        $http({ url: '/api-arpis/Api.php?url=getDatosVentaOriginal', method: 'GET', params: { sid: sid } })
            .then(function (r) {
                if ($scope.tkpVentaOriginal.clave !== clave) { return; }
                var x = (r && r.data) ? r.data : {};
                $scope.tkpVentaOriginal.cargando = false;
                if (x.estado === 'ok' && x.encontrado) {
                    $scope.tkpVentaOriginal.encontrado = true;
                    $scope.tkpVentaOriginal.canal = x.canal || '';
                    $scope.tkpVentaOriginal.notas = x.notas || '';
                }
            }, function () {
                if ($scope.tkpVentaOriginal.clave === clave) { $scope.tkpVentaOriginal.cargando = false; }
            });
    });

}]);
