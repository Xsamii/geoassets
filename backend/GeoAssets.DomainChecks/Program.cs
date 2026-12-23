using GeoAssets.Shared;
using GeoAssets.Features.Assets;

// Independent business fixtures; not a substitute for real PostGIS/API checks.
var cases=new (string Name,Action Run)[] {
    ("AC-24 Arabic search groups",()=>Equal("الهدي",Rules.Normalize("أَلْهُدَى"))),
    ("AC-24 ta marbuta search equivalence",()=>Equal("مدرسه",Rules.Normalize("مـدرسة"))),
    ("AC-24 English ASCII case",()=>Equal("asset-a12",Rules.Normalize("ASSET-A12"))),
    ("AC-24 literal SQL wildcard input",()=>Equal("%a\\%\\_\\\\b%",Rules.LiteralPattern("A%_\\b"))),
    ("AC-13 trim before scalar bound",()=>Equal("م",Rules.Text("  م  ",1,1))),
    ("AC-13 supplementary scalar counts once",()=>Equal("😀",Rules.Text("😀",1,1))),
    ("AC-13 too many scalars rejects",()=>Reject(()=>Rules.Text("😀😀",1,1))),
    ("AC-13 mandatory whitespace rejects",()=>Reject(()=>Rules.Text("  ",1,100))),
    ("AC-13 malformed Unicode rejects",()=>Reject(()=>Rules.Text("\ud800",1,100))),
    ("AC-13 NUL rejects",()=>Reject(()=>Rules.Text("a\0b",1,100))),
    ("AC-13 notes preserve spaces",()=>Equal(" x ",Rules.Text(" x ",0,1000,false))),
    ("AC-29 NaN longitude rejects",()=>Reject(()=>Rules.Point(new("Point",[double.NaN,24])))),
    ("AC-29 coordinate count rejects",()=>Reject(()=>Rules.Point(new("Point",[46,24,0])))),
    ("AC-29 longitude range rejects",()=>Reject(()=>Rules.Point(new("Point",[181,24])))),
    ("AC-29 wrong geometry rejects",()=>Reject(()=>Rules.Point(new("Polygon",[46,24])))),
    ("AC-14 condition enum rejects",()=>Reject(()=>AssetRules.Condition("healthy")))
};
var failed=0;foreach(var (name,run) in cases)try{run();Console.WriteLine("PASS "+name);}catch(Exception e){failed++;Console.Error.WriteLine("FAIL "+name+": "+e.Message);}
Console.WriteLine($"Domain checks: {cases.Length-failed} passed / {failed} failed; API/DB/geography acceptance NOT RUN here.");
return failed==0?0:1;
static void Equal(string expected,string actual){if(expected!=actual)throw new Exception($"Expected {expected}, observed {actual}");}
static void Reject(Action action){try{action();}catch(ApiFault e)when(e.Code=="INVALID_INPUT"){return;}throw new Exception("Expected INVALID_INPUT");}
