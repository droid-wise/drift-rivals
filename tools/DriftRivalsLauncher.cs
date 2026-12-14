using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;

internal static class DriftRivalsLauncher
{
    private static readonly Dictionary<string, string> Files = new Dictionary<string, string>
    {
        { "/index.html", "text/html; charset=utf-8" },
        { "/styles.css", "text/css; charset=utf-8" },
        { "/game.js", "text/javascript; charset=utf-8" },
        { "/online.js", "text/javascript; charset=utf-8" },
        { "/firebase-web.json", "application/json" },
        { "/vendor/three.min.js", "text/javascript; charset=utf-8" },
        { "/vendor/GLTFLoader.js", "text/javascript; charset=utf-8" },
        { "/vendor/three-LICENSE", "text/plain; charset=utf-8" },
        { "/maps/sample-hills.glb", "model/gltf-binary" }
    };

    private static int Main(string[] args)
    {
        try
        {
            const int port = 8766;
            const string address = "http://127.0.0.1:8766/";
            var server = new TcpListener(IPAddress.Loopback, port);
            server.Start();
            try
            {
                Console.WriteLine("Drift Rivals 3D: " + address);
                Console.WriteLine("Press Ctrl+C to stop.");
                if (Array.IndexOf(args, "--no-browser") < 0)
                    Process.Start(address);
                while (true)
                {
                    var client = server.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(_ => Serve(client));
                }
            }
            finally
            {
                server.Stop();
            }
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(error.Message);
            return 1;
        }
    }

    private static void Serve(TcpClient client)
    {
        using (client)
        {
            client.ReceiveTimeout = 3000;
            client.SendTimeout = 3000;
            try
            {
                var stream = client.GetStream();
                var headers = ReadHeaders(stream);
                var request = headers.Split(new[] { "\r\n" }, StringSplitOptions.None)[0].Split(' ');
                if (request.Length != 3)
                {
                    WriteHeaders(stream, "400 Bad Request", "text/plain", 0);
                    return;
                }
                if (request[0] != "GET" && request[0] != "HEAD")
                {
                    WriteHeaders(stream, "405 Method Not Allowed", "text/plain", 0);
                    return;
                }
                string path = request[1].Split('?')[0];
                if (path == "/") path = "/index.html";
                string contentType;
                if (!Files.TryGetValue(path, out contentType))
                {
                    WriteHeaders(stream, "404 Not Found", "text/plain", 0);
                    return;
                }
                using (var content = Assembly.GetExecutingAssembly().GetManifestResourceStream(path.Substring(1)))
                {
                    WriteHeaders(stream, "200 OK", contentType, content.Length);
                    if (request[0] == "GET") content.CopyTo(stream);
                }
            }
            catch (IOException) { }
            catch (SocketException) { }
        }
    }

    private static string ReadHeaders(Stream stream)
    {
        var headers = new StringBuilder();
        while (headers.Length < 8192)
        {
            int value = stream.ReadByte();
            if (value < 0) break;
            headers.Append((char)value);
            int end = headers.Length;
            if (end >= 4 && headers[end - 4] == '\r' && headers[end - 3] == '\n' &&
                headers[end - 2] == '\r' && headers[end - 1] == '\n') return headers.ToString();
        }
        throw new IOException("Incomplete request headers.");
    }

    private static void WriteHeaders(Stream stream, string status, string contentType, long size)
    {
        var bytes = Encoding.ASCII.GetBytes("HTTP/1.1 " + status + "\r\nContent-Type: " + contentType +
            "\r\nContent-Length: " + size + "\r\nCache-Control: no-store" +
            "\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n");
        stream.Write(bytes, 0, bytes.Length);
    }
}
