/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["teste/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
