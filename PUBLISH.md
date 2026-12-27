# Publish version 1.2.1

**English** · [Nederlands](#nederlands)

Extract the full ZIP. Run `Publish-GitHub.cmd` from the directory containing README.md. You need Git for Windows, Windows PowerShell, and GitHub CLI signed in with write access to tslenter/steam-controller-for-windows.

The script checks both downloads and clones main into a new temporary directory. Review the listed changes before confirming the push. Local versions replace the listed files, including any online edits to them. To inspect the full diff, run the printed git command in a second terminal. The original directory is left intact.

Confirm the release separately. If main is protected, use a pull request instead. If tag v1.2.1 exists, inspect the existing release on GitHub. Nothing is force-pushed or deleted. Keep release v1.1 available for the standalone firmware link.

## Nederlands

Pak de volledige ZIP uit. Start `Publish-GitHub.cmd` in de map met README.md. Je hebt Git voor Windows, Windows PowerShell en GitHub CLI met schrijftoegang tot tslenter/steam-controller-for-windows nodig.

Het script controleert beide downloads en kloont main naar een nieuwe tijdelijke map. Controleer de wijzigingen voordat je de push bevestigt. De lokale bestanden vervangen de getoonde bestanden, inclusief eventuele online bewerkingen daarin. Bekijk alle verschillen met de getoonde Git-opdracht in een tweede terminal. De oorspronkelijke map blijft intact.

Bevestig de release apart. Gebruik bij een beschermde main-branch een pull request. Bestaat tag v1.2.1 al, controleer dan de bestaande release op GitHub. Het script forceert geen push en verwijdert niets. Laat release v1.1 beschikbaar voor de losse firmwarelink.
