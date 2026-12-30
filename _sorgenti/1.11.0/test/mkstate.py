import json, random, datetime as dt
random.seed(7)
today = dt.date.today()
def iso(d): return d.isoformat()
def add_months(d, n):
    m = d.month - 1 + n; y = d.year + m // 12; m = m % 12 + 1
    return dt.date(y, m, min(d.day, 28))
funds = [
 {"id":"f1","name":"Spesa alimentare","icon":"basket","color":"#5FA98C","rule":{"kind":"calendar","value":300},"cap":"accumulate","state":"active","star":None},
 {"id":"f2","name":"Casa e affitto","icon":"home","color":"#9A8FC4","rule":{"kind":"calendar","value":600},"cap":"top","state":"active","star":None},
 {"id":"f3","name":"Utenze","icon":"bolt","color":"#D6A25E","rule":{"kind":"calendar","value":120},"cap":"accumulate","state":"active","star":None},
 {"id":"f4","name":"Svago e uscite","icon":"music","color":"#E0A874","rule":{"kind":"calendar","value":150},"cap":"accumulate","state":"active","star":None},
 {"id":"f5","name":"Auto","icon":"car","color":"#6E9DC4","rule":{"kind":"calendar","value":150},"cap":"accumulate","state":"active","star":None},
 {"id":"s1","name":"Fondo emergenze","icon":"umbrella","color":"#8FA3B3","rule":{"kind":"calendar","value":120},"cap":"accumulate","state":"active","star":{"target":3000,"date":iso(add_months(today,18)),"after":"stop","start":None}},
 {"id":"s2","name":"Viaggio in Giappone","icon":"plane","color":"#4FA69C","rule":{"kind":"calendar","value":100},"cap":"accumulate","state":"active","star":{"target":2500,"date":iso(add_months(today,10)),"after":"stop","start":None}},
]
txs = []; n = 0
def t(**k):
    global n; n += 1; k["id"] = "t%d" % n; txs.append(k)
start = add_months(today.replace(day=1), -14)
t(kind="adj", amount=4200, date=iso(start), seq=0)
m = start
while m <= today:
    for f in funds:
        d = m.replace(day=1)
        if d <= today: t(kind="mov", dir="fill", fundId=f["id"], amount=f["rule"]["value"], date=iso(d), seq=10, tag="refill")
    for fid, lo, hi, k in [("f1",40,90,5),("f2",600,600,1),("f3",50,80,2),("f4",15,60,4),("f5",30,70,2)]:
        for i in range(k):
            d = m.replace(day=random.randint(2, 27))
            if d <= today: t(kind="out", amount=round(random.uniform(lo, hi), 2), date=iso(d), fundId=fid, note="", seq=100)
    d = m.replace(day=27)
    if d <= today: t(kind="in", amount=2150, date=iso(d), incomeId="i1", note="Entrate mensili", seq=1)
    if m.month in (6, 12):
        d = m.replace(day=15)
        if d <= today: t(kind="in", amount=1800, date=iso(d), incomeId="i2", note="Premio", seq=1)
    if random.random() < .3:
        d = m.replace(day=random.randint(2, 27))
        if d <= today: t(kind="in", amount=round(random.uniform(40, 200), 2), date=iso(d), incomeId=None, note="Rimborso", seq=1)
    m = add_months(m, 1)
last27 = today.replace(day=27) if today.day >= 27 else add_months(today.replace(day=27), -1)
cfg = {"onboarded": True, "horizon": 12, "refill": {"day": 1},
 "incomes": [
  {"id":"i1","name":"Entrate mensili","icon":"salary","color":"#4FA69C","amount":2150,"unit":"month","every":1,"months":None,"start":"2025-01-27","startYm":None,"endYm":None,"active":True,"lastApplied":iso(last27)},
  {"id":"i2","name":"Premio","icon":"gift","color":"#E098AC","amount":1800,"unit":"month","every":1,"months":[6,12],"start":"2025-06-15","startYm":None,"endYm":None,"active":True,"lastApplied":iso(today)}],
 "funds": funds,
 "fixed": [{"id":"x1","name":"Netflix","amount":13.99,"fundId":"f4","unit":"month","every":1,"months":None,"start":"2025-01-05","until":None,"active":True,"lastApplied":iso(today)}],
 "accounts": [{"id":"a1","name":"Conto principale"}],
 "backup": {"last": iso(today - dt.timedelta(days=20)), "since": iso(start)},
 "collapsed": {"funds": False, "stars": False}}
state = {"cfg": cfg, "txs": txs, "lastPoint": iso(today - dt.timedelta(days=12)), "lastRefill": iso(today)}
open("state.json", "w").write(json.dumps(state))
print(len(txs), "movimenti")
