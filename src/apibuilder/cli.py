import typer
import uvicorn
import webbrowser

from threading import Timer
from apibuilder.server import app as server

app = typer.Typer()

@app.command()
def main():
    typer.echo("APIBuilder esta iniciando...")

    url = "http://localhost:8765"

    Timer(1.0,webbrowser.open,args=(url,)).start()

    uvicorn.run(
        server,
        host="localhost",
        port=8765
    )