/**
 * Web entry point for DRiPP.
 */
import {AppRegistry} from 'react-native';
import App from './App';

AppRegistry.registerComponent('DRiPPApp', () => App);

// Mount onto the DOM
AppRegistry.runApplication('DRiPPApp', {
  rootTag: document.getElementById('app-root'),
});
