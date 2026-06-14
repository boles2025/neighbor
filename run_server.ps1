$port = 8080
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()

Write-Host "Server started!"
Write-Host "Please open this link in your browser: http://localhost:$port/"
Write-Host "Press Ctrl+C to stop the server."

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $requestUrl = $context.Request.Url.LocalPath
        if ($requestUrl -eq "/") { $requestUrl = "/index.html" }
        
        $filePath = Join-Path $pwd $requestUrl
        $response = $context.Response
        
        if (Test-Path $filePath -PathType Leaf) {
            $content = [System.IO.File]::ReadAllBytes($filePath)
            $response.ContentLength64 = $content.Length
            
            if ($filePath -match "\.html$") { $response.ContentType = "text/html; charset=utf-8" }
            elseif ($filePath -match "\.css$") { $response.ContentType = "text/css; charset=utf-8" }
            elseif ($filePath -match "\.js$") { $response.ContentType = "application/javascript; charset=utf-8" }
            
            $response.OutputStream.Write($content, 0, $content.Length)
        } else {
            $response.StatusCode = 404
        }
        $response.Close()
    }
} finally {
    $listener.Stop()
}
