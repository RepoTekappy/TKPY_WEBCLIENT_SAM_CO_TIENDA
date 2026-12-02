//* V.1.

var VouControlPrismService = ['$q', '$http', '$cookieStore', 'ModelService','ModelService2', 'prismSessionInfo','NotificationService','ResourceNotificationService','$state','$uibModal','DocumentPersistedData',
function ($q, $http, $cookieStore, ModelService,ModelService2, prismSessionInfo,NotificationService,ResourceNotificationService,$state,$uibModal,DocumentPersistedData) {

return {
	
	//***********************************************
	//BUSCA LA CANTIDAD DE ITEMS EN EL DOC Y VALIDA SI ALCANZO EL MAXIMO
	//***********************************************
	CheckIfDocHaveMaxItem: function(sid,proceso){
		var d 	= $q.defer();
		
		
		ModelService2.get('Receiving',{sid:sid,cols:'*'}).then(function(data){
			var thisDocument= data[0];
			if (thisDocument.voutype==1)
			{
				var TotalItems= thisDocument.lineitems;
				if (proceso=='I')
					TotalItems= TotalItems+1;
				var MaxLineBol = sessionStorage.getItem("PFCONTROL_MAXLINEBOL");
				var MaxLineOtr = 9999;
				
				if (TotalItems<=MaxLineOtr)
					d.resolve(false);
				else
					d.resolve(true);
			}
			else
				d.resolve(false);
			
			
		});
		
		
		return d.promise;
	},

	putItem:function(vousid,vouItem) {
		//var defered = $q.defer();
		//var promise = defered.promise;
		var d 	= $q.defer();
		var reqCambioCantidad ={};

		// V1.1 - Acepta item de getVoucherItems (QTY, ORIG_QTY, SID) o recvitem de Prism (qty, origqty, sid)
		var itemSid = (vouItem.SID !== undefined) ? vouItem.SID : vouItem.sid;
		var itemQty = Number((vouItem.QTY !== undefined) ? vouItem.QTY : vouItem.qty);
		var itemOrigQty = Number((vouItem.ORIG_QTY !== undefined) ? vouItem.ORIG_QTY : vouItem.origqty);
		if (!itemSid || isNaN(itemQty) || isNaN(itemOrigQty))
		{
			console.log("VouControlPrismService.putItem: item invalido", vouItem);
			d.resolve(false);
			return d.promise;
		}

		console.log("antes del itemNote1");
		if (itemQty > itemOrigQty)
		{
			console.log("dentro del if itemNote1");
			reqCambioCantidad = {
				url: "/api-tekappy/Api.php?url=getModificarCantidadASN",
				method: "POST",
				dataType: "json",
				params: {
							"vousid": vousid,
							"recvitem": itemSid,
							"itemnote1": itemQty,
							"qty": itemOrigQty
						},
				headers: { "accept":"application/json, text/plain, version=2", "auth-session":sessionStorage.getItem("PRISMAUTH")}
				};
				console.log("saliendo del if itemNote1");
		}
		else
		{
			reqCambioCantidad = {
				url: "/api-tekappy/Api.php?url=getModificarCantidadASN",
				method: "POST",
				dataType: "json",
				params: {
							"vousid": vousid,
							"recvitem": itemSid,
							"itemnote1": itemQty,
							"qty": itemOrigQty
						},
				headers: { "accept":"application/json, text/plain, version=2", "auth-session":sessionStorage.getItem("PRISMAUTH")}
				};
		}


		
		  
		  
			$http(reqCambioCantidad).then(function (responseCambioCantidad) 
			{
				if (responseCambioCantidad.status==200)
				{
					//return 'OK';
					d.resolve(true);
				}	
				else
				{
					//return '';
					d.resolve(false);
				}
	
			},function (error) {
				//return '';
				d.resolve(false);
			});

		  
			return d.promise;
		 
  
		  
  
	  }
	
};

}];


var app = window.angular.module('prismPluginsEniac.service.VouControlPrismService', [])
.service('VouControlPrismService', VouControlPrismService);