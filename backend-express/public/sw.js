/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "1872c500de691dce40960bb85481de07"
  }, {
    "url": "index.html",
    "revision": "3f017b1d17a9e69c25a674148509226e"
  }, {
    "url": "icon-512x512.png",
    "revision": "926e3cea12e474add8a44a03bcc2bab7"
  }, {
    "url": "icon-192x192.png",
    "revision": "1a7a374298294fa6d8e6681c4d84ad1d"
  }, {
    "url": "favicon.svg",
    "revision": "153b1ec8fd80348cb2879593c204642b"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "51877e45bbe223dfb23ee1a989ee5971"
  }, {
    "url": "assets/WishlistPage-Czs5aKgT.js",
    "revision": null
  }, {
    "url": "assets/WarehousesPage-eO8i3b7V.js",
    "revision": null
  }, {
    "url": "assets/vendor-BNbdqvtP.js",
    "revision": null
  }, {
    "url": "assets/utils-DibrOhg3.js",
    "revision": null
  }, {
    "url": "assets/useOrders-CE22xbi8.js",
    "revision": null
  }, {
    "url": "assets/useAdminOrders-Bt3xksTZ.js",
    "revision": null
  }, {
    "url": "assets/useAdminCategories-Becx5Vv9.js",
    "revision": null
  }, {
    "url": "assets/ui-CMq8Xra8.js",
    "revision": null
  }, {
    "url": "assets/SupportPage-CGPjD3NS.js",
    "revision": null
  }, {
    "url": "assets/SettingsPage-ZW-xOTZ9.js",
    "revision": null
  }, {
    "url": "assets/RolesPage-Sc-XoqKM.js",
    "revision": null
  }, {
    "url": "assets/ReportsPage-CTvhzWwN.js",
    "revision": null
  }, {
    "url": "assets/RegisterPage-DRU614z0.js",
    "revision": null
  }, {
    "url": "assets/query-DG6P6wnP.js",
    "revision": null
  }, {
    "url": "assets/ProfilePage-YqeS8lR-.js",
    "revision": null
  }, {
    "url": "assets/ProductsPage-Cq-h5A4A.js",
    "revision": null
  }, {
    "url": "assets/ProductPage-BXGoKhn3.js",
    "revision": null
  }, {
    "url": "assets/ProductImage-CmUOHywT.js",
    "revision": null
  }, {
    "url": "assets/ProductDetailPage-Bs7aunH5.js",
    "revision": null
  }, {
    "url": "assets/PaymentsPage-BLQ6XO6V.js",
    "revision": null
  }, {
    "url": "assets/OrderTrackingPage-Di9v9RAx.js",
    "revision": null
  }, {
    "url": "assets/orderStorage-C19h7fSA.js",
    "revision": null
  }, {
    "url": "assets/OrdersPage-DpzCs7Ip.js",
    "revision": null
  }, {
    "url": "assets/OrdersPage-DCwKi9P1.js",
    "revision": null
  }, {
    "url": "assets/OrderDetailPage-DKUfhyWD.js",
    "revision": null
  }, {
    "url": "assets/OffersPage-CfZVBI2D.js",
    "revision": null
  }, {
    "url": "assets/NotificationsPage-ChUZAV9r.js",
    "revision": null
  }, {
    "url": "assets/NotificationsPage-BOe9YF1h.js",
    "revision": null
  }, {
    "url": "assets/NotFoundPage-B4M3lpZ6.js",
    "revision": null
  }, {
    "url": "assets/MembershipPage-H6pXq9Fz.js",
    "revision": null
  }, {
    "url": "assets/MarketingPage-Csgq2R1c.js",
    "revision": null
  }, {
    "url": "assets/LoginPage-CzEjKw5m.js",
    "revision": null
  }, {
    "url": "assets/InventoryPage-Dq0SZwpk.js",
    "revision": null
  }, {
    "url": "assets/index-DKR3yQA2.js",
    "revision": null
  }, {
    "url": "assets/index-CNy7h4b3.css",
    "revision": null
  }, {
    "url": "assets/HomePage-ChG7maXh.js",
    "revision": null
  }, {
    "url": "assets/form-DA4NPaob.js",
    "revision": null
  }, {
    "url": "assets/EmployeesPage-V6O55zTp.js",
    "revision": null
  }, {
    "url": "assets/DeliveryPartnersPage-0J8PEnQI.js",
    "revision": null
  }, {
    "url": "assets/DashboardPage-BRAns85A.js",
    "revision": null
  }, {
    "url": "assets/CustomersPage-C_0pPNLd.js",
    "revision": null
  }, {
    "url": "assets/CouponsPage-BB34p5qO.js",
    "revision": null
  }, {
    "url": "assets/clsx-B-dksMZM.js",
    "revision": null
  }, {
    "url": "assets/CheckoutPage-DhPPECo3.js",
    "revision": null
  }, {
    "url": "assets/CategoriesPage-5DzVWf81.js",
    "revision": null
  }, {
    "url": "assets/CartPage-BNpb7YlL.js",
    "revision": null
  }, {
    "url": "assets/AreaChart-BIVBzkeB.js",
    "revision": null
  }, {
    "url": "assets/appFallback-BuoeqJIy.js",
    "revision": null
  }, {
    "url": "assets/AdminPortalPage-BBGLjMJp.js",
    "revision": null
  }, {
    "url": "assets/AdminLayout-ufXgPYLC.js",
    "revision": null
  }, {
    "url": "assets/AddressesPage-DhfPYuDG.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "51877e45bbe223dfb23ee1a989ee5971"
  }, {
    "url": "favicon.svg",
    "revision": "153b1ec8fd80348cb2879593c204642b"
  }, {
    "url": "icon-192x192.png",
    "revision": "1a7a374298294fa6d8e6681c4d84ad1d"
  }, {
    "url": "icon-512x512.png",
    "revision": "926e3cea12e474add8a44a03bcc2bab7"
  }, {
    "url": "manifest.webmanifest",
    "revision": "8784d2492a2128e573986b8de7f888ca"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/images\.unsplash\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "unsplash-images",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 100,
      maxAgeSeconds: 2592000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    })]
  }), 'GET');

}));
//# sourceMappingURL=sw.js.map
//# sourceMappingURL=sw.js.map
