/**
 * Navigation type definitions for DRiPP.
 */

export type RootStackParamList = {
  Login: undefined;
  SignUp: undefined;
  MainTabs: undefined;
  ARTryOn: {garmentId?: string} | undefined;
  FitAdvisor: undefined;
  SavedLooks: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Wardrobe: undefined;
  Profile: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
