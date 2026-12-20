[CmdletBinding()]
param(
 [ValidateSet('New','Draft','Voice','Align','Check','Still','Preview','HD','4K','Studio')][string]$Mode='Preview',
 [ValidatePattern('^[a-zA-Z0-9][a-zA-Z0-9_-]*$')][string]$Video='02_clock',
 [ValidateSet('vertical','wide')][string]$Layout='vertical',
 [ValidateSet('lite','full')][string]$Look='full',
 [ValidateSet('clean','cinema')][string]$Image='clean',
 [ValidateSet('fixed','expression','speech')][string]$Mouth='fixed',
 [ValidateSet('auto','cpu','nvenc')][string]$Encoder='auto',
 [ValidateSet('auto','cpu','cuda')][string]$Device='auto',
 [ValidateRange(0,16)][int]$Workers=0, [ValidateRange(0,2147483647)][int]$Frame=0,
 [switch]$Captions,[string]$Browser,[string]$ScriptPath,[string]$Wav,[string]$Words,
 [string]$Python,[string]$Models,[string]$Speaker='am_michael',[double]$Speed=1.09,
 [switch]$Offline
)
$ErrorActionPreference='Stop'
function Resolve-ExistingPath([string]$Value){
 if($Value){return (Resolve-Path -LiteralPath $Value).ProviderPath}
}
$ScriptPath=Resolve-ExistingPath $ScriptPath
$Wav=Resolve-ExistingPath $Wav
$Words=Resolve-ExistingPath $Words
$Models=Resolve-ExistingPath $Models
$Browser=Resolve-ExistingPath $Browser
if($Python -and (Test-Path -LiteralPath $Python)){$Python=Resolve-ExistingPath $Python}
$prior=$env:RICKS_LOCAL_ORT
Push-Location -LiteralPath $PSScriptRoot
try {
 if($Mode -in @('New','Draft','Voice','Align')){
   if($Mode -eq 'New' -and !$PSBoundParameters.ContainsKey('Video')){throw 'Use -Video with a new project name.'}
   if(!$Python){
     $Python='python'
     if($Mode -eq 'Voice' -and $Device -ne 'cpu'){
       $candidates=@((Join-Path $PSScriptRoot '.venv\Scripts\python.exe'),(Join-Path $HOME 'Downloads\code-cartoon-gpu\code-cartoon-gpu\.venv\Scripts\python.exe'))
       foreach($item in $candidates){if(Test-Path -LiteralPath $item){$Python=$item; break}}
     }
   }
   if($Mode -eq 'Voice'){$env:RICKS_LOCAL_ORT='1'}
   $paramsList=@('-B','src/engine/tools/story.py',$Mode.ToLowerInvariant(),$Video,'--device',$Device.ToLowerInvariant(),'--speaker',$Speaker,'--speed',$Speed.ToString([Globalization.CultureInfo]::InvariantCulture))
   if($ScriptPath){$paramsList+=@('--script',$ScriptPath)}
   if($Wav){$paramsList+=@('--wav',$Wav)}
   if($Words){$paramsList+=@('--words',$Words)}
   if($Models){$paramsList+=@('--models',$Models)}
   & $Python @paramsList
   if($LASTEXITCODE -ne 0){throw "$Mode failed with exit code $LASTEXITCODE"}
   return
 }
 if(!(Get-Command node.exe -ErrorAction SilentlyContinue)){throw 'Install Node.js LTS first.'}
 if(!(Test-Path -LiteralPath 'node_modules\@remotion\cli\remotion-cli.js')){
   if((Test-Path 'node_modules') -and (Get-ChildItem 'node_modules' -Exclude '.cache' | Select-Object -First 1)){
     throw 'Incomplete node_modules. Run npm install in this project and try again.'
   }
   $npmArgs=@('install','--no-audit','--no-fund','--prefer-offline','--ignore-scripts')
   if($Offline){$npmArgs+='--offline'}
   & npm.cmd @npmArgs
   if($LASTEXITCODE -ne 0){throw 'Dependency installation failed.'}
 }
 $cc=if($Captions){'on'}else{'off'}
 $jobs=if($Workers -gt 0){[string]$Workers}else{'auto'}
 $opts=@('studio.mjs',$Mode,$Video,'--layout',$Layout.ToLowerInvariant(),'--look',$Look.ToLowerInvariant(),'--image',$Image.ToLowerInvariant(),'--mouth',$Mouth.ToLowerInvariant(),'--captions',$cc,'--frame',[string]$Frame,'--workers',$jobs,'--encoder',$Encoder.ToLowerInvariant())
 if(!$Browser -and $Mode -notin @('Check','Studio')){
   $existing=Join-Path $HOME 'Downloads\code-cartoon-gpu\code-cartoon-gpu\ricks-studio-v2\ricks-studio-v2\node_modules\.remotion'
   foreach($dir in @('node_modules\.remotion',$existing)){
     if(Test-Path -LiteralPath $dir){
       $Browser=Get-ChildItem -LiteralPath $dir -Recurse -File -Filter 'chrome-headless-shell.exe' | Select-Object -First 1 -ExpandProperty FullName
       if($Browser){break}
     }
   }
   if(!$Browser){
     $edge=Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'
     if(Test-Path -LiteralPath $edge){$Browser=$edge}elseif($Offline){throw 'Use -Browser with a local Chromium executable.'}
   }
 }
 if($Browser){$opts+=@('--browser',$Browser)}
 $ff=Get-Command ffmpeg.exe -ErrorAction SilentlyContinue
 if($ff){$opts+=@('--ffmpeg',$ff.Source)}
 & node.exe @opts
 if($LASTEXITCODE -ne 0){throw "$Mode failed with exit code $LASTEXITCODE"}
} finally {
 $env:RICKS_LOCAL_ORT=$prior
 Pop-Location
}
