// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  // baseUrl:'http://192.168.1.116:4000/api/employees',
  apiUrl: 'http://localhost:4000/api/rsd',
  baseUrl: 'http://localhost:4000/api/rsd',
  baseFeeUrl: 'http://localhost:4000/api/rsd',
  loaderUrl: '/assets/images/loader1.gif',
  picURL: './assets/images/members',
  jsonUrl: '../assets/data/staff-categories.json',
 
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
