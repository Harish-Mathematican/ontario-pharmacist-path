/* Units 22-24 */
UNITS.push(
{id:'math',cat:'math',t:'Pharmacy calculations',
i:'The calculations every program tests. Show your steps and write units on every line.',
obj:['Calculate quantity and days supply','Calculate liquid doses','Convert units of measure','Work with weight-based doses, percentages and dilutions'],
sec:[
{h:'Quantity to dispense',s:['Quantity equals the dose each time, times how many times a day, times the number of days.','For example, two tablets twice a day for ten days is two times two times ten, which is forty tablets.']},
{h:'Days supply',s:['Days supply equals the quantity dispensed divided by the daily dose.','For example, ninety tablets taken one, three times a day: the daily dose is three tablets, and ninety divided by three is thirty days.']},
{h:'Liquid doses',s:['To find the number of millilitres, divide the dose you want by the concentration.','For example, a suspension of 250 mg per 5 mL contains 50 mg in each millilitre.','A dose of 375 mg divided by 50 mg per mL is 7.5 mL.']},
{h:'Conversions',s:['One gram is 1000 milligrams, and one milligram is 1000 micrograms.','One litre is 1000 millilitres. One kilogram is 2.2 pounds.','One teaspoon is 5 mL, and one tablespoon is 15 mL.']},
{h:'Weight-based doses',s:['Convert pounds to kilograms first, by dividing by 2.2.','Then multiply the weight in kilograms by the dose in milligrams per kilogram.','For example, a 44 pound child is 20 kilograms; at 15 mg per kg, the dose is 300 mg.']},
{h:'Percent strength and dilution',s:['One percent weight in weight means one gram of drug in 100 grams of product.','One percent weight in volume means one gram in 100 millilitres.','For dilutions, use C1 times V1 equals C2 times V2: the starting strength times the starting volume equals the final strength times the final volume.']},
{h:'Insulin, inhalers and drops',s:['U-100 insulin has 100 units in each millilitre, so a 3 mL pen holds 300 units.','For an inhaler, days equals the number of puffs in the inhaler divided by puffs per day.','For eye drops, assume about 20 drops per millilitre unless told otherwise.']}],
ex:[{q:'Sig: 1 tab TID x 14 days. Quantity?',a:'1 x 3 x 14 = 42 tablets.'},{q:'Cephalexin 250 mg/5 mL. Dose 500 mg QID x 7 days. Total volume?',a:'250/5 = 50 mg per mL. 500/50 = 10 mL per dose. 10 x 4 x 7 = 280 mL.'},{q:'How many grams of hydrocortisone in 30 g of 1% cream?',a:'30 x 1/100 = 0.3 g.'}],
mist:['Forgetting to convert pounds to kilograms','Dividing the wrong way in liquid doses','Dropping units'],
tip:'Write units on every line. Most wrong answers come from a missed conversion, not bad arithmetic.',
k:[['mg/mL','Concentration of a liquid'],['U-100','100 units of insulin per mL'],['w/v','Grams per 100 mL'],['C1V1 = C2V2','The dilution formula']]},

{id:'bmath',cat:'math',t:'Business math: pricing, profit and inventory',
i:'Pricing and stock calculations from your math and business courses.',
obj:['Calculate prescription prices','Tell markup and margin apart','Apply discounts and tax','Calculate inventory turnover'],
sec:[
{h:'Markup on cost',s:['Selling price equals cost times one plus the markup percent.','For example, a 20 dollar item with a 25 percent markup sells for 25 dollars.']},
{h:'Prescription price',s:['A prescription price is usually the drug cost, plus the markup, plus the dispensing fee.','Drug plans set their own rules for what they pay.']},
{h:'Profit and margin',s:['Gross profit equals selling price minus cost.','Margin is profit as a percent of the selling price: profit divided by price, times 100.','Markup is based on cost; margin is based on selling price.']},
{h:'Discounts and tax',s:['Sale price equals price times one minus the discount percent.','Ontario HST is 13 percent. Prescriptions are not taxed.']},
{h:'Inventory turnover',s:['Turnover equals cost of goods sold divided by average inventory.','A higher number means stock is selling faster.']}],
ex:[{q:'Cost $40, markup 30%, dispensing fee $11.99. Price?',a:'40 x 1.30 = 52.00; + 11.99 = $63.99.'},{q:'Cost $12, price $16. Margin?',a:'Profit $4. 4 / 16 x 100 = 25%.'}],
mist:['Calculating margin on cost instead of price','Charging HST on prescriptions'],
tip:'Markup is on cost; margin is on selling price. Exams love to mix them up.',
k:[['Markup','Amount added to cost, as a percent of cost'],['Margin','Profit as a percent of selling price'],['Dispensing fee','Professional fee added to each prescription']]},

{id:'job',cat:'comm',t:'Placement, getting hired and growing',
i:'Training paths, placement success, interviews and your next step.',
obj:['Compare training paths','Prepare for and succeed in placement','Write a resume and answer common interview questions','Plan your growth'],
sec:[
{h:'Training paths',s:['Public colleges offer an Ontario College Certificate in community pharmacy assistant, usually about 30 weeks over two terms, with labs and a field placement.','Private career colleges offer diplomas of about 32 to 40 weeks, with placements of about 140 to 200 hours. Check that the school is registered in Ontario.','Some pharmacies hire and train people on the job, because no licence is required.']},
{h:'Before placement',s:['Many programs require a recent police check, immunization records, and first aid and CPR certificates.','Some also require a minimum grade average before you can go on placement.']},
{h:'During placement',s:['Arrive early, dress professionally and keep everything confidential.','Ask to practise every part of the workflow: intake, data entry, filling, billing, compliance packs and inventory.','Keep a daily log, and ask your preceptor for feedback every week.','Treat placement as a long job interview. Many students are hired by their placement site.']},
{h:'Your resume',s:['Keep it to one page: your training, placement tasks, pharmacy software you used, languages, and customer service experience.','List certificates such as first aid, CPR and WHMIS.']},
{h:'Interview questions',s:['Tell me about a time you handled an upset customer. Use a short story with the situation, what you did, and the result.','How do you stay accurate when it is busy? Talk about reading labels three times, scanning and never rushing a fill.','What would you refer to the pharmacist? Any clinical question, any recommendation, any alert, and any error.']},
{h:'Growing',s:['Grow into compounding, long-term care, inventory or front store roles.','Many assistants go on to become regulated pharmacy technicians. See the Become a technician tab.']}],
ex:[{q:'An interviewer asks: why do you want to work in a pharmacy?',a:'Connect your answer to helping people, accuracy and teamwork, and give one real example from your training or placement.'}],
mist:['Using your phone during placement','Doing tasks outside your role to impress'],
tip:'Your placement is a long job interview: be early, accurate and curious.',
k:[['Placement','Supervised work experience in a real pharmacy'],['Preceptor','The pharmacy professional who supervises your placement'],['Police check','Criminal record check many employers require']]}
);
