// Explicit reviewed test fixture. Never derive these expected IDs from
// production data at runtime. Add one exact ID only after a sourced menu check.
export const FOOD_GROUPS=Object.freeze([
  {service:'Lunch / Dinner',section:'',meals:['Lunch','Dinner'],ids:[
    'cornbread','biscuits','gator','wings','eggs','tomato','bbq-shrimp','gumbo','caesar','pear','fried-chicken','waffles','etouffee','jambalaya','mushroom','carbonara','roast-chicken','redfish','salmon','crab','filet','ribeye','raw-oysters','wood-oysters','burger','garden-district-ceviche','corn-ribs','cajun-crab-hushpuppies','salmon-tartare','roasted-peach-salad','frenchmen-fried-oysters','voodoo-krewe-snapper','oysters-rockefeller','hanger-steak','cajun-tomahawk','prime-rib-po-boy','blackened-chicken-po-boy','shrimp-po-boy','fried-oyster-po-boy','fried-chicken-sandwich']},
  {service:'Dessert (Lunch / Dinner)',section:'',meals:['Lunch','Dinner','Dessert'],ids:['beignets','chocolate','date-cake','elvis','holy-sunday']},
  {service:'Brunch',section:'',meals:['Brunch'],ids:['watermelon','steak-eggs','gravy','crab-benedict','bayou-breakfast-slam','avocado-toast','eggs-sardou','voodoo-brunch-burger','banana-french-toast-sticks','crawfish-benedict','bacon-benedict']},
  {service:'Lunch / Dinner',section:'Sides',meals:['Lunch','Dinner'],ids:['tasso-ham-mac-cheese','crawfish-cornbread-stuffing','smokey-collards','scalloped-potatoes','braised-green-beans','cajun-waffle-fries','red-beans-rice','charred-broccolini-cauliflower']},
  {service:'Thursday special (Dine-in only)',section:'Daily Specials',meals:[],ids:['thursday-prime-rib']},
  {service:'Monday–Friday special (Open–3 PM)',section:'Lunch Special',meals:[],ids:['cajun-fries-lunch-special','fried-chicken-lunch-special']},
]);
export const HISTORICAL_FOOD_ROUTES=Object.freeze([['mac','corn-ribs'],['grits','voodoo-krewe-snapper'],['fried-oysters','frenchmen-fried-oysters']]);
export const UNPAIRED_DISH_IDS=Object.freeze(['tasso-ham-mac-cheese','crawfish-cornbread-stuffing','smokey-collards','scalloped-potatoes','braised-green-beans','cajun-waffle-fries','red-beans-rice','charred-broccolini-cauliflower','cajun-fries-lunch-special','fried-chicken-lunch-special']);
export const EXPECTED_ACTIVE_DISH_IDS=FOOD_GROUPS.flatMap(group=>group.ids).sort();
export const EXPECTED_ACTIVE_DISH_COUNT=EXPECTED_ACTIVE_DISH_IDS.length;
export const EXPECTED_FOOD_RECORD_COUNT=EXPECTED_ACTIVE_DISH_COUNT+HISTORICAL_FOOD_ROUTES.length;
export const expectedServiceIds=(service='')=>FOOD_GROUPS.filter(group=>!service||group.meals.includes(service)).flatMap(group=>group.ids).sort();
export const expectedServiceCount=service=>expectedServiceIds(service).length;
export const expectedSectionIds=section=>FOOD_GROUPS.filter(group=>group.section===section).flatMap(group=>group.ids).sort();

export const EXPECTED_YOU_PICK_IDS=Object.freeze(['blackened-chicken-po-boy','cajun-fries-lunch-special','caesar','fried-chicken-lunch-special','fried-oyster-po-boy','gumbo','pear','red-beans-rice','shrimp-po-boy','smokey-collards','wings'].sort());

export const EXPECTED_HAPPY_HOUR_BAR_BITE_IDS=Object.freeze(['biscuits','burger','cornbread','eggs','garden-district-ceviche','gator','gumbo','pear']);
export const EXPECTED_HAPPY_HOUR_IDS=Object.freeze([...EXPECTED_HAPPY_HOUR_BAR_BITE_IDS,'frenchmen-fried-oysters','oysters-rockefeller','raw-oysters','wood-oysters','wings'].sort());
