// Karma configuration
// Generated on Tue Jul 22 2014 23:49:26 GMT+0200 (Romance Daylight Time)

module.exports = function(config) {

  var mapToSrcFolder = function (path) {return ['src', path].join('/');};

  var piskelScripts = require('./src/piskel-script-list.js').scripts.map(mapToSrcFolder);
  piskelScripts.push('test/js/testutils/**/*.js');
  piskelScripts.push('test/js/**/*.js');

  config.set({

    // base path that will be used to resolve all patterns (eg. files, exclude)
    basePath: '',


    // frameworks to use
    // available frameworks: https://npmjs.org/browse/keyword/karma-adapter
    frameworks: ['jasmine'],


    // Declared explicitly. Left implicit, Karma auto-loads every karma-* package
    // it finds in node_modules, so a single plugin that fails to load aborts the
    // whole run - which is how the dead PhantomJS launcher used to break `grunt
    // unit-test` long after it stopped being used.
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher')
    ],


    // list of files / patterns to load in the browser
    files: piskelScripts.concat([
      './node_modules/promise-polyfill/promise.js'
    ]),


    // list of files to exclude
    exclude: [],


    // preprocess matching files before serving them to the browser
    // available preprocessors: https://npmjs.org/browse/keyword/karma-preprocessor
    preprocessors: {
    },


    // test results reporter to use
    // possible values: 'dots', 'progress'
    // available reporters: https://npmjs.org/browse/keyword/karma-reporter
    reporters: ['progress'],


    // web server port
    port: 9876,


    // enable / disable colors in the output (reporters and logs)
    colors: true,


    // level of logging
    // possible values: config.LOG_DISABLE || config.LOG_ERROR || config.LOG_WARN || config.LOG_INFO || config.LOG_DEBUG
    logLevel: config.LOG_INFO,


    // enable / disable watching file and executing tests whenever any file changes
    autoWatch: true,


    // start these browsers
    // available browser launchers: https://npmjs.org/browse/keyword/karma-launcher
    // Headless Chrome is auto-detected on the usual install paths; set CHROME_BIN
    // to point at another Chromium-based binary (Brave, Edge, Chromium, ...).
    browsers: [process.env.CI ? 'ChromeHeadlessNoSandbox' : 'ChromeHeadless'],

    // Sandboxing is unavailable in most CI containers.
    customLaunchers: {
      ChromeHeadlessNoSandbox: {
        base: 'ChromeHeadless',
        flags: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage']
      }
    },


    // Continuous Integration mode
    // if true, Karma captures browsers, runs the tests and exits
    singleRun: true
  });
};
